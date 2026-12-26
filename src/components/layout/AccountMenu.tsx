import { Menu } from '@base-ui/react/menu'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faRightFromBracket, faUser } from '../../assets/icons'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'

interface AccountMenuProps {
  icon: ReactNode
  onLogout: () => Promise<void>
}

export function AccountMenu({ icon, onLogout }: AccountMenuProps): ReactNode {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="account-trigger" aria-label="Tài khoản">
        {icon}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="account-positioner" align="end" sideOffset={8}>
          <Menu.Popup className="account-menu">
            <Menu.LinkItem closeOnClick render={<Link to={ROUTES.PROFILE} />}>
              <FontAwesomeIcon icon={faUser} />
              Trang cá nhân
            </Menu.LinkItem>
            <Menu.Item onClick={onLogout}>
              <FontAwesomeIcon icon={faRightFromBracket} />
              Đăng xuất
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
