import React, { useState } from 'react';
import workshopHeroUrl from '../assets/login-workshop-hero.webp?inline';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  IconButton,
  Alert,
  Fade
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '../store/apiSlice';
import { setCredentials } from '../store/authSlice';
import { LogKaroBrandMark } from '../components/AboutSoftwareDialog';

// Icons
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';

const desktopInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    bgcolor: '#FFFFFF',
    transition: 'all 0.2s',
    '& fieldset': {
      borderColor: '#C9C8C5'
    },
    '&:hover fieldset': {
      borderColor: '#A8A6A1'
    },
    '&.Mui-focused': {
      bgcolor: '#FFFFFF',
      boxShadow: '0 0 0 3px rgba(195, 156, 87, 0.16)',
      '& fieldset': {
        borderColor: '#AD873E',
        borderWidth: 1.5
      }
    }
  },
  '& .MuiInputBase-input': {
    py: { md: '10px', lg: '12px' },
    fontSize: '0.92rem',
    color: '#172335'
  }
};

const mobileInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    bgcolor: '#F8FAFC',
    transition: 'all 0.2s',
    '& fieldset': {
      borderColor: '#E2E8F0'
    },
    '&:hover fieldset': {
      borderColor: '#CBD5E1'
    },
    '&.Mui-focused': {
      bgcolor: '#FFFFFF',
      '& fieldset': {
        borderColor: '#C89F5A',
        borderWidth: 1.5
      }
    }
  },
  '& .MuiInputBase-input': {
    py: 1.1,
    fontSize: '0.9rem',
    color: '#0F172A'
  }
};

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [login, { isLoading, error }] = useLoginMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setValidationError('Please enter your Email or Staff ID and password.');
      return;
    }
    setValidationError('');

    try {
      const response = await login({ email: email.trim(), password }).unwrap();
      dispatch(setCredentials({ user: response.user, token: response.token, rememberMe }));

      // Redirect based on role and modulesAccess
      if (response.user.role === 'worker') {
        navigate('/worker');
      } else if (response.user.modulesAccess && Array.isArray(response.user.modulesAccess) && response.user.modulesAccess.length > 0) {
        if (response.user.modulesAccess.includes('/')) {
          navigate('/');
        } else {
          const firstAllowed = response.user.modulesAccess.find((p: string) => p !== '/manager') || '/';
          navigate(firstAllowed);
        }
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const getErrorMessage = () => {
    if (validationError) return validationError;
    if (!error) return null;
    const errObj = error as any;
    return errObj?.data?.message || errObj?.error || 'Invalid credentials. Please check your email and password.';
  };

  const errorMessage = getErrorMessage();

  const renderLoginFields = (variant: 'desktop' | 'mobile') => {
    const isDesktop = variant === 'desktop';
    const fieldSx = isDesktop ? desktopInputSx : mobileInputSx;
    const labelColor = isDesktop ? '#172335' : '#334155';
    const iconColor = isDesktop ? '#667286' : '#94A3B8';

    return (
      <Box component="form" onSubmit={handleLogin} noValidate>
        {errorMessage && (
          <Fade in={Boolean(errorMessage)}>
            <Alert
              severity="error"
              sx={{
                mb: 2,
                borderRadius: 2,
                bgcolor: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                fontSize: '0.82rem',
                py: 0.4,
                '& .MuiAlert-icon': {
                  color: '#DC2626',
                  fontSize: 19
                }
              }}
            >
              {errorMessage}
            </Alert>
          </Fade>
        )}

        <Box sx={{ mb: isDesktop ? 'clamp(12px, 1.9vh, 20px)' : 2 }}>
          <Typography
            sx={{
              color: labelColor,
              fontWeight: isDesktop ? 700 : 600,
              fontSize: isDesktop ? '0.84rem' : '0.82rem',
              mb: 0.65
            }}
          >
            Email or Staff ID
          </Typography>
          <TextField
            fullWidth
            placeholder={isDesktop ? 'Enter email or staff ID' : 'e.g. staff@unnatiarts.com or ST-101'}
            variant="outlined"
            size="small"
            value={email}
            autoComplete="username"
            onChange={(e) => {
              setEmail(e.target.value);
              if (validationError) setValidationError('');
            }}
            disabled={isLoading}
            required
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineRoundedIcon sx={{ color: iconColor, fontSize: 19 }} />
                  </InputAdornment>
                )
              }
            }}
            sx={fieldSx}
          />
        </Box>

        <Box sx={{ mb: isDesktop ? 'clamp(10px, 1.5vh, 18px)' : 1.8 }}>
          <Typography
            sx={{
              color: labelColor,
              fontWeight: isDesktop ? 700 : 600,
              fontSize: isDesktop ? '0.84rem' : '0.82rem',
              mb: 0.65
            }}
          >
            Password
          </Typography>
          <TextField
            fullWidth
            placeholder="••••••••••••"
            type={showPassword ? 'text' : 'password'}
            variant="outlined"
            size="small"
            value={password}
            autoComplete="current-password"
            onChange={(e) => {
              setPassword(e.target.value);
              if (validationError) setValidationError('');
            }}
            disabled={isLoading}
            required
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: iconColor, fontSize: 19 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      sx={{
                        minWidth: 38,
                        minHeight: 38,
                        color: iconColor,
                        '&:hover': { color: '#475569' }
                      }}
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <VisibilityOffOutlinedIcon sx={{ fontSize: 18 }} />
                      ) : (
                        <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
                      )}
                    </IconButton>
                  </InputAdornment>
                )
              }
            }}
            sx={fieldSx}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: isDesktop ? 'clamp(14px, 2.2vh, 22px)' : 2.5 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                size="small"
                sx={{
                  color: isDesktop ? '#B8B5AE' : '#CBD5E1',
                  p: { xs: 1, sm: 0.5 },
                  mr: 0.5,
                  '&.Mui-checked': {
                    color: isDesktop ? '#AD873E' : '#C89F5A'
                  }
                }}
              />
            }
            label={
              <Typography
                variant="body2"
                sx={{
                  color: isDesktop ? '#263447' : '#64748B',
                  fontSize: '0.84rem',
                  fontWeight: 500
                }}
              >
                Keep me signed in
              </Typography>
            }
          />
        </Box>

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={isLoading}
          endIcon={!isLoading && <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />}
          sx={{
            py: isDesktop ? 'clamp(10px, 1.45vh, 14px)' : 1.2,
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: isDesktop ? '0.96rem' : '0.92rem',
            textTransform: 'none',
            bgcolor: isDesktop ? '#AD873E' : undefined,
            background: isDesktop ? undefined : 'linear-gradient(135deg, #C89F5A 0%, #A87D38 100%)',
            color: '#FFFFFF',
            boxShadow: isDesktop
              ? '0 6px 15px rgba(160, 123, 50, 0.22)'
              : '0 6px 16px -4px rgba(200, 159, 90, 0.35)',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: isDesktop ? '#9B7632' : undefined,
              background: isDesktop ? undefined : 'linear-gradient(135deg, #B88F4A 0%, #986D28 100%)',
              boxShadow: '0 8px 20px -4px rgba(160, 123, 50, 0.4)'
            },
            '&.Mui-disabled': {
              bgcolor: '#AD873E',
              opacity: 0.75,
              color: '#FFFFFF'
            }
          }}
        >
          {isLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
              <CircularProgress size={18} color="inherit" thickness={4} />
              <span>Signing in...</span>
            </Box>
          ) : (
            'Sign in'
          )}
        </Button>
      </Box>
    );
  };

  return (
    <>
      {/* PC & Laptop Split-Screen Workstation Login (md / >= 900px only) */}
      <Box
        sx={{
          display: { xs: 'none', md: 'grid' },
          height: '100dvh',
          minHeight: 540,
          width: '100%',
          overflow: 'hidden',
          gridTemplateColumns: {
            md: 'minmax(0, 62fr) minmax(360px, 38fr)',
            lg: 'minmax(0, 69fr) minmax(380px, 31fr)',
            xl: 'minmax(0, 72.2fr) minmax(410px, 27.8fr)'
          },
          bgcolor: '#F8F5EF'
        }}
      >
        {/* Left Workshop Hero Showcase */}
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            height: '100%',
            bgcolor: '#2A2018'
          }}
        >
          <Box
            component="img"
            src={workshopHeroUrl}
            alt="Unnati Arts CNC stone carving workshop"
            decoding="sync"
            loading="eager"
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '58% center',
              display: 'block',
              userSelect: 'none'
            }}
          />

          {/* Warm Bottom Scrim for Bottom Strip Readability */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to top, rgba(18, 13, 9, 0.88) 0%, rgba(18, 13, 9, 0.42) 14%, transparent 34%)',
              pointerEvents: 'none'
            }}
          />

          {/* Top-Left Brand Badge */}
          <Box
            sx={{
              position: 'absolute',
              top: 'clamp(16px, 2.6vh, 28px)',
              left: 'clamp(18px, 2.2vw, 32px)',
              bgcolor: '#FFFFFF',
              borderRadius: '10px',
              px: '13px',
              py: '7px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.24)',
              display: 'inline-flex',
              alignItems: 'center'
            }}
          >
            <img
              src="/logo.png"
              alt="Unnati Arts"
              style={{
                height: 'clamp(28px, 2.6vw, 38px)',
                width: 'auto',
                display: 'block',
                objectFit: 'contain'
              }}
            />
          </Box>

          {/* Bottom-Left Workflow Capabilities Strip */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 'clamp(16px, 2.6vh, 28px)',
              left: 'clamp(20px, 2.4vw, 36px)',
              right: '24px',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              color: '#FFF9F0',
              fontSize: 'clamp(13px, 1vw, 15.5px)',
              fontWeight: 500,
              letterSpacing: '0.15px'
            }}
          >
            <span>Work orders</span>
            <Box component="span" sx={{ width: '1.5px', height: 15, bgcolor: '#C39C57', opacity: 0.9 }} />
            <span>Machine production</span>
            <Box component="span" sx={{ width: '1.5px', height: 15, bgcolor: '#C39C57', opacity: 0.9 }} />
            <span>Inventory &amp; workforce</span>
          </Box>
        </Box>

        {/* Right Ivory Workstation Sign-In Panel (fluid spacing for 720p/768p Laptops & 1080p+ PCs) */}
        <Box
          sx={{
            height: '100dvh',
            overflowY: 'auto',
            bgcolor: '#F8F5EF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 'clamp(24px, 2.6vw, 48px)',
            py: 'clamp(16px, 2.6vh, 36px)',
            borderLeft: '1px solid #EAE2D3'
          }}
        >
          {/* Centered Sign-In Form Area */}
          <Box sx={{ width: '100%', maxWidth: 390, my: 'auto', py: 1 }}>
            <Typography
              component="h1"
              sx={{
                color: '#172335',
                fontWeight: 800,
                fontSize: 'clamp(26px, 2.15vw, 38px)',
                letterSpacing: '-0.8px',
                lineHeight: 1.15,
                mb: '6px'
              }}
            >
              Welcome back
            </Typography>
            <Typography
              sx={{
                color: '#263447',
                fontSize: 'clamp(13px, 0.95vw, 15.5px)',
                lineHeight: 1.4,
                mb: 'clamp(16px, 2.6vh, 30px)'
              }}
            >
              Sign in to your Unnati Arts workstation
            </Typography>

            {renderLoginFields('desktop')}
          </Box>

          {/* Bottom LogKaro & Copyright Footer */}
          <Box
            sx={{
              width: '100%',
              pt: 'clamp(10px, 1.6vh, 20px)',
              textAlign: 'center',
              color: '#6C7480',
              flexShrink: 0
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                mb: '6px'
              }}
            >
              <Typography component="span" sx={{ fontSize: '12.5px', color: '#526070', fontWeight: 500 }}>
                Powered by
              </Typography>
              <LogKaroBrandMark variant="pill" />
            </Box>
            <Typography sx={{ fontSize: '11px', color: '#526070', lineHeight: 1.45, fontWeight: 500 }}>
              An Operations Management Platform by Handmath Technologies
            </Typography>
            <Typography sx={{ fontSize: '10px', color: '#6C7480', lineHeight: 1.45, mt: '2px' }}>
              © 2026 Handmath Technologies India Private Limited. All rights reserved.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Mobile Compact Workstation Login Card (< 900px) */}
      <Box
        sx={{
          display: { xs: 'flex', md: 'none' },
          minHeight: '100dvh',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#F8FAFC',
          background: 'radial-gradient(circle at 50% 0%, rgba(200, 159, 90, 0.08) 0%, transparent 50%), #F8FAFC',
          p: 2,
          py: 'max(16px, env(safe-area-inset-top))'
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 440,
            p: { xs: 2.5, sm: 4 },
            borderRadius: 4,
            bgcolor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderTop: '4px solid #C89F5A',
            boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04)',
            position: 'relative'
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
                p: 1,
                borderRadius: 2.5,
                bgcolor: '#FAFAFA',
                border: '1px solid #F1F5F9'
              }}
            >
              <img
                src="/logo.png"
                alt="Unnati Arts"
                style={{
                  height: 46,
                  maxWidth: 180,
                  objectFit: 'contain'
                }}
              />
            </Box>

            <Typography
              variant="h5"
              sx={{
                color: '#0F172A',
                fontWeight: 700,
                fontSize: '1.35rem',
                letterSpacing: '-0.3px',
                mb: 0.5
              }}
            >
              Sign In to Workstation
            </Typography>

            <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.85rem' }}>
              Enterprise Resource Planning &amp; Production Portal
            </Typography>
          </Box>

          {renderLoginFields('mobile')}

          <Box
            sx={{
              mt: 3,
              pt: 2,
              borderTop: '1px solid #F1F5F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.8
            }}
          >
            <ShieldOutlinedIcon sx={{ fontSize: 14, color: '#94A3B8' }} />
            <Typography sx={{ color: '#94A3B8', fontSize: '0.82rem', fontWeight: 500 }}>
              256-Bit Encrypted Secure Session
            </Typography>
          </Box>
        </Paper>
      </Box>
    </>
  );
};

export default Login;
