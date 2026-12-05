from math import cos, degrees, pi, sin

from PIL import Image, ImageDraw, ImageFont
from pydantic import BaseModel

from kine.arm import TwoJointArm
from kine.types import TipPosition


class RenderConfig(BaseModel):
    frame_width_px: int = 640
    frame_height_px: int = 480
    radius_px: int = 10
    padding_px: int = 16
    link_width_px: int = 8
    target_outline_width_px: int = 2
    label_font_size_px: int = 18
    reach_width_px: int = 1
    reach_dash_count: int = 72
    background_rgb: tuple[int, int, int] = (18, 18, 22)
    target_rgb: tuple[int, int, int] = (120, 180, 255)
    link_rgb: tuple[int, int, int] = (220, 220, 230)
    joint_rgb: tuple[int, int, int] = (200, 80, 80)
    label_rgb: tuple[int, int, int] = (210, 210, 220)
    reach_rgb: tuple[int, int, int] = (84, 84, 98)


class WorldPoint(BaseModel):
    x_m: float
    y_m: float


class PixelPoint(BaseModel):
    x_px: float
    y_px: float


def joint_positions_m(arm: TwoJointArm) -> list[WorldPoint]:
    elbow_x_m = arm.l1 * cos(arm.angles.theta1)
    elbow_y_m = arm.l1 * sin(arm.angles.theta1)
    tip_x_m = elbow_x_m + arm.l2 * cos(arm.angles.theta1 + arm.angles.theta2)
    tip_y_m = elbow_y_m + arm.l2 * sin(arm.angles.theta1 + arm.angles.theta2)
    return [
        WorldPoint(x_m=0.0, y_m=0.0),
        WorldPoint(x_m=elbow_x_m, y_m=elbow_y_m),
        WorldPoint(x_m=tip_x_m, y_m=tip_y_m),
    ]


def arm_pixels_per_meter(arm: TwoJointArm, config: RenderConfig) -> float:
    reach_m = arm.l1 + arm.l2
    if reach_m <= 0:
        raise ValueError("arm reach must be positive")
    half_min_side_px = min(config.frame_width_px, config.frame_height_px) / 2
    usable_radius_px = half_min_side_px - config.radius_px - config.padding_px
    return usable_radius_px / reach_m


def frame_origin_px(config: RenderConfig) -> PixelPoint:
    return PixelPoint(x_px=config.frame_width_px / 2, y_px=config.frame_height_px / 2)


def meters_to_pixels(point: WorldPoint, origin: PixelPoint, px_per_m: float) -> PixelPoint:
    return PixelPoint(
        x_px=origin.x_px + point.x_m * px_per_m,
        y_px=origin.y_px - point.y_m * px_per_m,
    )


def pixels_to_meters(point: PixelPoint, origin: PixelPoint, px_per_m: float) -> WorldPoint:
    if px_per_m <= 0:
        raise ValueError("pixels per meter must be positive")
    return WorldPoint(
        x_m=(point.x_px - origin.x_px) / px_per_m,
        y_m=(origin.y_px - point.y_px) / px_per_m,
    )


def world_point_from_frame_pixel(
    pixel: PixelPoint,
    arm: TwoJointArm,
    config: RenderConfig,
) -> WorldPoint:
    return pixels_to_meters(pixel, frame_origin_px(config), arm_pixels_per_meter(arm, config))


def format_world_point(point: WorldPoint) -> str:
    return f"{point.x_m:.2f} m, {point.y_m:.2f} m"


def format_joint_angles(arm: TwoJointArm) -> str:
    return f"{arm.angles.theta1:.2f} rad, {arm.angles.theta2:.2f} rad"


def circle_bbox(center: PixelPoint, radius_px: float) -> tuple[float, float, float, float]:
    return (
        center.x_px - radius_px,
        center.y_px - radius_px,
        center.x_px + radius_px,
        center.y_px + radius_px,
    )


def reach_radii_m(arm: TwoJointArm) -> list[float]:
    """The circles bounding where the tip can go: the joints turn freely, so it reaches the ring between them."""
    inner_m = abs(arm.l1 - arm.l2)
    outer_m = arm.l1 + arm.l2
    if inner_m == 0:
        return [outer_m]
    return [inner_m, outer_m]


def draw_dashed_circle(
    draw: ImageDraw.ImageDraw,
    center: PixelPoint,
    radius_px: float,
    config: RenderConfig,
) -> None:
    dash_rad = pi / config.reach_dash_count
    for index in range(config.reach_dash_count):
        start_rad = 2 * index * dash_rad
        draw.arc(
            circle_bbox(center, radius_px),
            start=degrees(start_rad),
            end=degrees(start_rad + dash_rad),
            fill=config.reach_rgb,
            width=config.reach_width_px,
        )


def render_arm(arm: TwoJointArm, target: TipPosition, config: RenderConfig) -> Image.Image:
    image = Image.new("RGB", (config.frame_width_px, config.frame_height_px), config.background_rgb)
    draw = ImageDraw.Draw(image)
    origin_px = frame_origin_px(config)
    px_per_m = arm_pixels_per_meter(arm, config)
    joints_m = joint_positions_m(arm)
    joints_px = [meters_to_pixels(point_m, origin_px, px_per_m) for point_m in joints_m]
    target_m = WorldPoint(x_m=target.x, y_m=target.y)
    target_px = meters_to_pixels(target_m, origin_px, px_per_m)

    for radius_m in reach_radii_m(arm):
        draw_dashed_circle(draw, origin_px, radius_m * px_per_m, config)
    draw.ellipse(
        circle_bbox(target_px, config.radius_px),
        outline=config.target_rgb,
        width=config.target_outline_width_px,
    )
    draw.line(
        [(point.x_px, point.y_px) for point in joints_px],
        fill=config.link_rgb,
        width=config.link_width_px,
    )
    for joint_px in joints_px:
        draw.ellipse(circle_bbox(joint_px, config.radius_px), fill=config.joint_rgb)

    font = ImageFont.load_default(size=config.label_font_size_px)
    line_height_px = config.label_font_size_px + 4
    draw.text(
        (config.padding_px, config.padding_px),
        f"current {format_world_point(joints_m[-1])}",
        fill=config.label_rgb,
        font=font,
    )
    draw.text(
        (config.padding_px, config.padding_px + line_height_px),
        f"angles  {format_joint_angles(arm)}",
        fill=config.label_rgb,
        font=font,
    )
    draw.text(
        (config.padding_px, config.padding_px + 2 * line_height_px),
        f"target  {format_world_point(target_m)}",
        fill=config.target_rgb,
        font=font,
    )
    return image
