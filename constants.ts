
import { FontOption, BackgroundOption, InkColor, SoundOption } from './types';

export const FONTS: FontOption[] = [
  { id: 'patrick', name: 'Bút mảnh (Patrick)', class: 'font-patrick' },
  { id: 'caveat', name: 'Phóng khoáng (Caveat)', class: 'font-caveat' },
  { id: 'charm', name: 'Thanh tao (Charm)', class: 'font-charm' },
  { id: 'itim', name: 'Tròn trịa (Itim)', class: 'font-itim' },
  { id: 'kalam', name: 'Bút nét thanh (Kalam)', class: 'font-kalam' },
  { id: 'mali', name: 'Đáng yêu (Mali)', class: 'font-mali' },
  { id: 'charmonman', name: 'Quý tộc (Charmonman)', class: 'font-charmonman' },
  { id: 'pattaya', name: 'Cá tính (Pattaya)', class: 'font-pattaya' },
  { id: 'garamond', name: 'Cổ điển (Garamond)', class: 'font-garamond' },
  { id: 'vietnam', name: 'Hiện đại (Modern)', class: 'font-sans' },
];

export const BACKGROUNDS: BackgroundOption[] = [
  { id: 'notebook', name: 'Vở học sinh', type: 'texture', value: 'paper-ruled' },
  { id: 'legal', name: 'Giấy kẻ vàng', type: 'color', value: '#fef9c3' },
  { id: 'grid', name: 'Giấy ô ly', type: 'texture', value: 'paper-grid' },
  { id: 'vintage', name: 'Giấy cũ cổ điển', type: 'color', value: '#f3e5ab' },
  { id: 'parchment', name: 'Giấy da ngả vàng', type: 'color', value: '#e6d5b8' },
  { id: 'kraft', name: 'Giấy Kraft nâu', type: 'color', value: '#d2b48c' },
  { id: 'white-ruled', name: 'Trắng kẻ ngang', type: 'color', value: '#ffffff' },
  { id: 'midnight-ruled', name: 'Giấy đêm (Đen)', type: 'color', value: '#1e293b' },
];

export const INK_COLORS: InkColor[] = [
  { id: 'black', name: 'Mực đen', value: '#0f172a' },
  { id: 'blue', name: 'Xanh mực', value: '#1e40af' },
  { id: 'purple', name: 'Tím hoa cà', value: '#701a75' },
  { id: 'brown', name: 'Nâu Sepia', value: '#78350f' },
  { id: 'green', name: 'Xanh lá rừng', value: '#064e3b' },
  { id: 'red', name: 'Đỏ rượu', value: '#991b1b' },
  { id: 'grey', name: 'Xám bút chì', value: '#475569' },
  { id: 'white', name: 'Mực trắng', value: '#f8fafc' },
];

export const SOUNDS: SoundOption[] = [
  { id: 'typewriter', name: 'Máy chữ cổ', url: 'https://www.soundjay.com/communication/typewriter-key-1.mp3' },
  { id: 'pencil', name: 'Viết chì', url: 'https://www.soundjay.com/misc/pencil-writing-1.mp3' },
  { id: 'mechanical', name: 'Bàn phím cơ', url: 'https://www.soundjay.com/communication/keyboard-typing-1.mp3' },
  { id: 'classic', name: 'Văn phòng', url: 'https://www.soundjay.com/communication/keyboard-typing-2.mp3' },
];
