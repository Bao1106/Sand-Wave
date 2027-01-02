// Số chỉnh cảm giác nằm hết trong tuning.json (tên trùng tên trường bên Unity).
// Đây chỉ là tên hiện ra và khoảng kéo cho bảng chỉnh.
import data from './tuning.json' with { type: 'json' };
export type Key = keyof typeof data;
export const DEFAULTS: Readonly<Record<Key, number>> = { ...data };
export const T: Record<Key, number> = { ...data };
type Row = [Key, string, number, number, number];
export const GROUPS: [string, Row[]][] = [
  ['Viên cát', [
    ['m_BallMass', 'Độ nặng', 0.3, 3, 0.05], ['m_BallMassPower', 'To thì nặng nhanh cỡ nào', 0.8, 3, 0.05],
    ['m_GrowPerUnit', 'Tốc độ to ra', 0, 0.08, 0.001], ['m_BallMaxRadius', 'Bán kính lớn nhất', 0.6, 2.2, 0.05],
    ['m_RollDragDry', 'Cản lăn trên cát khô', 0, 4, 0.05], ['m_RollDragWet', 'Cản lăn trên cát ướt', 0, 8, 0.1], ['m_BallBounce', 'Độ nảy', 0, 0.8, 0.01],
  ]],
  ['Cua', [
    ['m_CrabSpeed', 'Tốc độ chạy', 2, 10, 0.1], ['m_PushForce', 'Lực đẩy', 10, 160, 1], ['m_JumpSpeed', 'Sức nhảy', 4, 12, 0.1],
    ['m_SteerAssist', 'Trợ lái khi đẩy', 0, 1.6, 0.05], ['m_RideForce', 'Lực đạp khi đứng trên viên', 0, 80, 1],
    ['m_Balance', 'Chân bám trên viên', 2, 40, 0.5], ['m_RideWobble', 'Độ chao khi đứng trên viên', 0, 4, 0.1], ['m_KnockSpeed', 'Viên nhanh cỡ nào thì cua ngã', 1, 10, 0.1],
  ]],
  ['Sóng và tường', [
    ['m_CalmSeconds', 'Quãng êm, giây', 10, 300, 5], ['m_DrawSeconds', 'Biển rút, giây', 5, 60, 1], ['m_AfterSeconds', 'Dư âm, giây', 5, 120, 5],
    ['m_WaveSmall', 'Sóng nhỏ cao', 0.2, 2, 0.05], ['m_WaveMedium', 'Sóng vừa cao', 0.2, 2.5, 0.05], ['m_WaveBig', 'Sóng to cao', 0.2, 3, 0.05],
    ['m_WallStrength', 'Sức chịu của tường', 0.2, 3, 0.05], ['m_DrySeconds', 'Cát ướt khô sau, giây', 10, 120, 5],
  ]],
  ['Sóng lướt', [
    ['m_SurfHeight', 'Sóng lướt cao', 0, 2, 0.05], ['m_SurfSeconds', 'Bao lâu một con, giây', 3, 20, 0.5], ['m_SurfSlant', 'Sóng chéo cỡ nào', 0, 0.3, 0.01], ['m_SurfHold', 'Sóng giữ viên chắc cỡ nào', 0, 24, 0.5],
  ]],
  ['Dính đồ và nổ', [
    ['m_StickSmall', 'Bán kính để dính vịt, cua con', 0.3, 1.2, 0.05], ['m_StickMedium', 'Bán kính để dính bóng, dép', 0.3, 1.3, 0.05], ['m_StickBig', 'Bán kính để dính cua bạn', 0.3, 1.35, 0.05],
    ['m_BurstSpeed', 'Lăn nhanh cỡ nào thì nổ được', 2, 12, 0.1], ['m_BurstHit', 'Va mạnh cỡ nào thì nổ', 1, 10, 0.1],
  ]],
  ['Món dính đổi tính viên cát', [
    ['m_DuckHop', 'Dính vịt: sóng hất còn mấy phần', 0.2, 1, 0.05], ['m_Bounce', 'Dính bóng: nảy lại mấy phần', 0, 0.9, 0.01], ['m_Slide', 'Dính dép: còn cản mấy phần', 0.05, 1, 0.05], ['m_SlideSpeed', 'Dính dép: nhanh gấp mấy lần cua chạy', 1.25, 3, 0.05],
  ]],
  ['Vòi phun và chiếc ô', [
    ['m_JetLift', 'Vòi cao gấp mấy lần độ chênh nước', 1, 8, 0.1], ['m_JetFlow', 'Nước qua đường hầm nhanh cỡ nào', 0.2, 3, 0.1], ['m_JetMin', 'Chênh bao nhiêu thì bắt đầu phun', 0.02, 0.5, 0.01], ['m_GlideFall', 'Cầm ô thì rơi nhanh cỡ nào', 0.5, 4, 0.1],
  ]],
  ['Chuyến ra đảo', [
    ['m_Melt', 'Viên cát tan nhanh cỡ nào', 0, 0.12, 0.001], ['m_Hop', 'Sóng hất bay cao cỡ nào', 0, 2.5, 0.05], ['m_HopPump', 'Bấm nhảy đúng lúc thì cao thêm mấy lần', 1, 2, 0.05], ['m_VentLift', 'Lỗ phun trên đảo mạnh cỡ nào', 0.2, 1.5, 0.05], ['m_PlugRadius', 'Bán kính để bịt được lỗ phun', 0.45, 1, 0.01],
    ['m_KiteSink', 'Bám diều thì rơi nhanh cỡ nào', 0.2, 3, 0.1], ['m_KiteWind', 'Gió biển thổi mạnh cỡ nào', 0, 10, 0.1], ['m_KiteTurn', 'Diều lái nhanh cỡ nào', 1, 10, 0.1], ['m_KitePop', 'Thả cát thì vọt mạnh cỡ nào', 0, 15, 0.5],
  ]],
  ['Hang', [['m_DigSeconds', 'Giữ nút đào bao lâu, giây', 0.2, 2, 0.1], ['m_TunnelRange', 'Hai hang nối nhau trong khoảng', 3, 15, 0.5], ['m_CarryRadius', 'Viên to cỡ nào thì hết bê được', 0.3, 0.9, 0.02]]],
  ['Bãi và máy quay', [
    ['m_Gravity', 'Trọng lực', 5, 30, 0.5], ['m_CamDistance', 'Khoảng cách máy quay', 5, 20, 0.5], ['m_CamPitch', 'Độ cao góc nhìn', 0.15, 1.2, 0.02], ['m_CamShake', 'Rung khi va mạnh', 0, 2, 0.05],
  ]],
];
