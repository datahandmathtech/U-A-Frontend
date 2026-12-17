import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useNavigate, useLocation, useRouteError } from 'react-router-dom';
import { styled } from '@mui/system';

// Fancy background with gradient & subtle animation
const GradientBackground = styled(Box)({
  position: 'fixed',
  inset: 0,
  background: 'linear-gradient(135deg, hsl(210, 40%, 15%), hsl(210, 40%, 25%))',
  zIndex: -1,
  overflow: 'hidden',
});

// Animated circles for a premium glass‑morphism feel
const AnimatedCircle = styled('div')({
  position: 'absolute',
  borderRadius: '50%',
  background: 'rgba(255,255,255,0.08)',
  animation: 'float 12s infinite ease-in-out',
  '@keyframes float': {
    '0%': { transform: 'translate(0, 0) scale(1)' },
    '50%': { transform: 'translate(30vw, -20vh) scale(1.5)' },
    '100%': { transform: 'translate(0, 0) scale(1)' },
  },
});

export default function NotFound() {
  const navigate = useNavigate();
  const location = useLocation();
  const error: any = useRouteError();

  const isRouteError = !!error;
  const goHome = () => navigate('/');
  const reload = () => window.location.reload();

  return (
    <>
      <GradientBackground>
        {/* Three floating circles for visual depth */}
        <AnimatedCircle style={{ width: 200, height: 200, top: '10%', left: '15%' }} />
        <AnimatedCircle style={{ width: 300, height: 300, top: '60%', left: '70%' }} />
        <AnimatedCircle style={{ width: 150, height: 150, top: '40%', left: '40%' }} />
      </GradientBackground>

      <Box
        sx={{
          minHeight: 'calc(100dvh - 80px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          px: { xs: 2, sm: 3 },
          py: 4,
          color: '#fff',
        }}
      >
        <Typography variant="h1" sx={{ fontWeight: 700, mb: 2, fontSize: { xs: '3rem', md: '5rem' } }}>
          {isRouteError ? 'Error' : '404'}
        </Typography>
        <Typography
          variant="h5"
          sx={{
            mb: 3,
            fontSize: { xs: '1.05rem', sm: '1.4rem' },
            maxWidth: 560,
            '& code': { display: 'inline', wordBreak: 'break-all', overflowWrap: 'anywhere', whiteSpace: 'normal' }
          }}
        >
          {isRouteError
            ? (error?.statusText || error?.message || 'An unexpected error occurred while loading this page.')
            : <>Oops! The page <code>{location.pathname}</code> could not be found.</>}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap', gap: 1.5, width: { xs: '100%', sm: 'auto' }, maxWidth: { xs: 320, sm: 'none' } }}>
          {isRouteError && (
            <Button
              variant="outlined"
              color="inherit"
              onClick={reload}
              sx={{ px: { xs: 2.5, sm: 3 }, py: 1.5, minHeight: 44, width: { xs: '100%', sm: 'auto' }, fontWeight: 600, borderColor: 'rgba(255,255,255,0.4)' }}
            >
              Reload Page
            </Button>
          )}
          <Button
            variant="contained"
            color="primary"
            onClick={goHome}
            sx={{
              px: { xs: 2.5, sm: 4 },
              py: 1.5,
              minHeight: 44,
              width: { xs: '100%', sm: 'auto' },
              fontWeight: 600,
              background: 'linear-gradient(45deg, hsl(210, 70%, 60%), hsl(210, 70%, 40%))',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              ':hover': {
                background: 'linear-gradient(45deg, hsl(210, 80%, 65%), hsl(210, 80%, 45%))',
              },
            }}
          >
            Go to Dashboard
          </Button>
        </Box>
      </Box>
    </>
  );
}
