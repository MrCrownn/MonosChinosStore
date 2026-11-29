import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

interface Props {
  children: React.ReactNode;
}

/**
 * Exige sesión iniciada, sin importar el rol.
 * A diferencia de RutaProtegida, que además exige rol admin.
 */
export function RutaSesion({ children }: Props) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
