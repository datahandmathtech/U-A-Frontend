import React from 'react';
import { Dialog, Box, Typography, Button, useTheme, useMediaQuery } from '@mui/material';
import ChatRoomThread from '../Chat/ChatRoomThread';

interface ProductChatDrawerProps {
  open: boolean;
  onClose: () => void;
  slab: any;
  projectId?: string;
  projectName?: string;
  onOpenOrder?: () => void;
}

export const ProductChatDrawer: React.FC<ProductChatDrawerProps> = ({
  open,
  onClose,
  slab,
  projectId,
  projectName,
  onOpenOrder
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const slabId = slab?.id || projectId || '';
  const resolvedProjectId = projectId || slab?.projectId || slab?.id || '';
  const title = slab?.clientName || slab?.name || projectName || 'Work Order Chat';
  const subtitle = slab?.size
    ? `${projectName ? `${projectName} • ` : ''}${slab.size}`
    : projectName || 'Team Discussion Room';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={isMobile}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: { xs: 0, sm: 3.5 },
            margin: { xs: 0, sm: 1.5 },
            overflow: 'hidden',
            height: { xs: '100dvh', sm: '88dvh' },
            maxHeight: { xs: '100dvh', sm: 'calc(100dvh - 24px)' },
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 24px 48px rgba(0,0,0,0.2)'
          }
        }
      }}
    >
      {slabId ? (
        <ChatRoomThread
          slabId={slabId}
          projectId={resolvedProjectId}
          title={title}
          subtitle={subtitle}
          avatarPhoto={slab?.customerPhoto}
          isActive={open}
          onClose={onClose}
          onOpenOrder={onOpenOrder}
          height="100%"
        />
      ) : (
        <Box sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Chat room unavailable
          </Typography>
          <Button variant="outlined" onClick={onClose}>Close</Button>
        </Box>
      )}
    </Dialog>
  );
};

export default ProductChatDrawer;
