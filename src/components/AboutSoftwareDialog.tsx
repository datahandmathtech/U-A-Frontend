import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

interface LogKaroBrandMarkProps {
  variant?: 'light' | 'pill';
  showTrademark?: boolean;
}

/**
 * Reusable LogKaro brand lockup used in the About Software modal and workstation Login footer.
 */
export const LogKaroBrandMark: React.FC<LogKaroBrandMarkProps> = ({
  variant = 'light',
  showTrademark = false
}) => {
  const isPill = variant === 'pill';

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isPill ? '6px' : '7px',
        fontWeight: 800,
        fontSize: isPill ? '15px' : '20px',
        letterSpacing: '-0.6px',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...(isPill
          ? {
              bgcolor: '#0A1322',
              color: '#FFFFFF',
              border: '1.5px solid #F5B928',
              borderRadius: '8px',
              px: '10px',
              py: '4px',
              boxShadow: '0 2px 8px rgba(10, 19, 34, 0.22)'
            }
          : {
              color: '#172335'
            })
      }}
    >
      <Box
        component="span"
        sx={{
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          width: isPill ? 22 : 30,
          height: isPill ? 22 : 30,
          border: isPill ? '1.4px solid #F5B928' : '1.4px solid #D2A74E',
          bgcolor: '#FFFFFF',
          color: isPill ? '#0A1322' : '#141D29',
          fontSize: isPill ? '8px' : '11px',
          fontWeight: 800,
          letterSpacing: '-0.8px',
          boxShadow: isPill ? '0 0 0 2px #FEF3C7 inset' : '0 0 0 2px #F8ECD4 inset',
          flexShrink: 0
        }}
      >
        <Box
          component="i"
          sx={{
            display: 'grid',
            placeItems: 'center',
            border: isPill ? '1px solid #0A1322' : '1px solid #283445',
            borderRadius: '50%',
            width: isPill ? 15 : 20,
            height: isPill ? 15 : 20,
            fontStyle: 'normal',
            lineHeight: 1
          }}
        >
          LK
        </Box>
      </Box>
      <Box component="span">
        Log
        <Box component="span" sx={{ color: isPill ? '#F5B928' : '#AD873E' }}>
          Karo
        </Box>
        {showTrademark && (
          <Box
            component="sup"
            sx={{
              fontSize: '9px',
              letterSpacing: 0,
              verticalAlign: 'super',
              ml: '1px',
              fontWeight: 700
            }}
          >
            ™
          </Box>
        )}
      </Box>
    </Box>
  );
};

interface AboutSoftwareDialogProps {
  open: boolean;
  onClose: () => void;
}

const AboutSoftwareDialog: React.FC<AboutSoftwareDialogProps> = ({ open, onClose }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="about-software-title"
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: 'rgba(18, 32, 51, 0.5)',
            backdropFilter: 'blur(1px)'
          }
        },
        paper: {
          sx: {
            width: 'min(470px, calc(100vw - 32px))',
            maxWidth: '470px',
            border: '1px solid #E7DFCE',
            bgcolor: '#FFFDFA',
            borderRadius: '16px',
            color: '#172335',
            boxShadow: '0 25px 80px rgba(17, 24, 39, 0.22)',
            maxHeight: '90dvh',
            overflow: 'auto',
            m: 2
          }
        }
      }}
    >
      {/* Header with Top Gold Accent */}
      <Box
        sx={{
          p: '24px 26px 19px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '10px',
          borderTop: '4px solid #C39C57'
        }}
      >
        <Box>
          <Box
            id="about-software-title"
            sx={{
              fontSize: '23px',
              fontWeight: 800,
              letterSpacing: '-0.6px',
              lineHeight: 1.25,
              color: '#172335'
            }}
          >
            Unnati Arts
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                fontSize: '11px',
                fontWeight: 800,
                color: '#A5803E',
                bgcolor: '#FBF2DF',
                px: '7px',
                py: '3px',
                borderRadius: '4px',
                ml: '6px',
                verticalAlign: 'middle',
                letterSpacing: 0
              }}
            >
              ERP v2.0
            </Box>
          </Box>
          <Typography
            sx={{
              fontSize: '12px',
              color: '#6C7480',
              mt: '5px',
              fontWeight: 500
            }}
          >
            About Software
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          aria-label="Close About Software"
          size="small"
          sx={{
            color: '#7E8792',
            mt: '-2px',
            mr: '-4px',
            '&:hover': {
              color: '#192435',
              bgcolor: '#F8F5EF'
            }
          }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Body Content */}
      <DialogContent sx={{ p: '0 26px 25px !important' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            gap: '8px',
            mb: '17px',
            fontSize: '13px',
            color: '#526070'
          }}
        >
          <Typography component="span" sx={{ fontSize: '13px', color: '#526070', fontWeight: 500 }}>
            Powered by
          </Typography>
          <LogKaroBrandMark variant="light" showTrademark />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gap: '17px',
            borderTop: '1px solid #E5DED1',
            borderBottom: '1px solid #E5DED1',
            py: '19px'
          }}
        >
          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '10px',
                color: '#727C88',
                letterSpacing: '0.7px',
                textTransform: 'uppercase',
                mb: '6px'
              }}
            >
              Customised and developed by
            </Typography>
            <Typography
              sx={{
                fontSize: '13px',
                lineHeight: 1.5,
                fontWeight: 700,
                color: '#172335'
              }}
            >
              Handmath Technologies India Private Limited
            </Typography>
          </Box>

          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '10px',
                color: '#727C88',
                letterSpacing: '0.7px',
                textTransform: 'uppercase',
                mb: '6px'
              }}
            >
              LogKaro software copyright registration
            </Typography>
            <Typography
              sx={{
                fontSize: '16px',
                lineHeight: 1.5,
                fontWeight: 700,
                color: '#A5803E',
                letterSpacing: '0.15px'
              }}
            >
              SW-2026023596
            </Typography>
            <Typography
              sx={{
                fontSize: '11px',
                color: '#687587',
                lineHeight: 1.55,
                mt: '5px'
              }}
            >
              Registered in India. Registration refers to the underlying LogKaro software, not a separate registration for Unnati Arts ERP.
            </Typography>
          </Box>
        </Box>

        <Typography
          sx={{
            fontSize: '11px',
            lineHeight: 1.6,
            textAlign: 'center',
            color: '#7B8490',
            my: '17px'
          }}
        >
          © 2026 Handmath Technologies India Private Limited.
          <br />
          All rights reserved.
        </Typography>

        <Button
          type="button"
          fullWidth
          onClick={onClose}
          sx={{
            py: '11px',
            bgcolor: '#C39C57',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '14px',
            borderRadius: '8px',
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': {
              bgcolor: '#B58E49',
              boxShadow: 'none'
            }
          }}
        >
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AboutSoftwareDialog;
