import { Button, Result } from 'antd';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';
import { useAppSelector } from '../store/hooks';
import { UserRole } from '../types/Auth';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const { t } = useI18n();
  const location = useLocation();
  const { isAuthenticated, user } = useAppSelector(state => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
    return <Navigate to="/acesso-negado" replace />;
  }

  if (user && !user.active) {
    return (
      <Result
        status="warning"
        title={t('auth.disabledTitle')}
        subTitle={t('auth.disabledSubtitle')}
        extra={<Button href="/login">{t('auth.backToLogin')}</Button>}
      />
    );
  }

  return <Outlet />;
};
