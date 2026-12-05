from kine.arm import TwoJointArm
from kine.render import RenderConfig, arm_pixels_per_meter, frame_origin_px, render_arm
from kine.types import JointAngles, TipPosition

# The arm points straight up, so the frame's right side holds only the reach circles.
UP = JointAngles(theta1=1.5708, theta2=0.0)


def pixel_right_of_origin(arm: TwoJointArm, radius_m: float, config: RenderConfig) -> tuple[int, int, int]:
    image = render_arm(arm, TipPosition(x=0.0, y=0.5), config)
    origin = frame_origin_px(config)
    x_px = round(origin.x_px + radius_m * arm_pixels_per_meter(arm, config))
    # A one-pixel circle lands on the radius or the pixel inside it.
    colors = {image.getpixel((x, round(origin.y_px))) for x in (x_px - 1, x_px)}
    return config.reach_rgb if config.reach_rgb in colors else next(iter(colors))


def test_frame_draws_the_arms_full_reach() -> None:
    config = RenderConfig()
    arm = TwoJointArm(l1=1.0, l2=1.0, angles=UP)
    assert pixel_right_of_origin(arm, 2.0, config) == config.reach_rgb
    assert pixel_right_of_origin(arm, 1.0, config) == config.background_rgb


def test_frame_draws_the_hole_unequal_links_cannot_reach() -> None:
    config = RenderConfig()
    arm = TwoJointArm(l1=1.0, l2=0.5, angles=UP)
    assert pixel_right_of_origin(arm, 1.5, config) == config.reach_rgb
    assert pixel_right_of_origin(arm, 0.5, config) == config.reach_rgb
