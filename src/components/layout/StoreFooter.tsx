import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { faClock, faComment, faEnvelope, faLocationDot, faPhone } from '../../assets/icons'
import facebook from '../../assets/icons/facebook-f.svg'
import instagram from '../../assets/icons/instagram.svg'
import tiktok from '../../assets/icons/tiktok.svg'
import { ROUTES } from '../../constants/routes'
import type { MenuItem } from './StoreLayout'

const socialLinks = [
  { label: 'Facebook', icon: facebook, path: 'https://www.facebook.com/thien.bao.324875' },
  { label: 'Instagram', icon: instagram, path: 'https://www.instagram.com/baomk147/' },
  { label: 'TikTok', icon: tiktok, path: 'https://www.tiktok.com/@tbhocweb' },
]

const email = 'thienbaomk147@gmail.com'
const phone = '9868825206'
const zalo = '0868825206'

interface Props {
  brand: ReactNode
  homePath: string
  links: MenuItem[]
  signedIn: boolean
}

export function StoreFooter({ brand, homePath, links, signedIn }: Props): ReactNode {
  return (
    <footer className="store-footer">
      <div className="store-footer-content">
        <div className="footer-brand">
          <Link to={homePath} aria-label="Trang chủ BaDun">{brand}</Link>
          <nav aria-label="Mạng xã hội">
            {socialLinks.map((link: typeof socialLinks[number]): ReactNode => (
              <a key={link.path} href={link.path} aria-label={link.label} title={link.label}
                target="_blank" rel="noopener noreferrer">
                <img src={link.icon} alt="" />
              </a>
            ))}
          </nav>
        </div>
        <nav aria-label="Danh mục sách">
          <h2>Danh mục sách</h2>
          {links.map((link: MenuItem): ReactNode => (
            <Link key={link.path} to={link.path}>{link.label}</Link>
          ))}
        </nav>
        <nav aria-label="Hỗ trợ khách hàng">
          <h2>Hỗ trợ khách hàng</h2>
          <Link to={ROUTES.ORDERS}>Đơn hàng của tôi</Link>
          {signedIn ? <Link to={ROUTES.PROFILE}>Hồ sơ cá nhân</Link> : (
            <>
              <Link to={ROUTES.LOGIN}>Đăng nhập</Link>
              <Link to={ROUTES.REGISTER}>Đăng ký</Link>
            </>
          )}
          <a href={'https://zalo.me/' + zalo} target="_blank" rel="noopener noreferrer">
            <FontAwesomeIcon icon={faComment} aria-hidden="true" /> Zalo {zalo}
          </a>
          <span>Phạm Thiện Bảo</span>
        </nav>
        <address>
          <h2>Liên hệ</h2>
          <p><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" /> 98 Mễ Trì Thượng, Mỹ Đình, Hà Nội</p>
          <p><FontAwesomeIcon icon={faClock} aria-hidden="true" /> Giờ mở cửa 07:00 – 20:00</p>
          <a href={'tel:' + phone}><FontAwesomeIcon icon={faPhone} aria-hidden="true" /> {phone}</a>
          <a href={'mailto:' + email}><FontAwesomeIcon icon={faEnvelope} aria-hidden="true" /> {email}</a>
        </address>
      </div>
    </footer>
  )
}
