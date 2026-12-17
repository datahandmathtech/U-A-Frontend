import { useTheme, useMediaQuery } from '@mui/material';

/**
 * Shared responsive breakpoint flags so pages and modals stay consistent across phone/tablet widths.
 */
export function useResponsive() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isCompact = useMediaQuery(theme.breakpoints.down('md'));
  return { theme, isMobile, isTablet, isCompact };
}
