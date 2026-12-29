import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Menu,
  MenuItem,
  Divider,
  Collapse,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Avatar,
  Chip,
  Tooltip,
  Badge,
  Snackbar,
  Alert
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import NotificationsOffRoundedIcon from '@mui/icons-material/NotificationsOffRounded';
import MarkChatUnreadRoundedIcon from '@mui/icons-material/MarkChatUnreadRounded';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RadioButtonCheckedRoundedIcon from '@mui/icons-material/RadioButtonCheckedRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ExitToAppRoundedIcon from '@mui/icons-material/ExitToAppRounded';
import PrecisionManufacturingRoundedIcon from '@mui/icons-material/PrecisionManufacturingRounded';
import {
  apiSlice,
  useGetProjectByIdQuery,
  useUpdateProjectMutation,
  useGetAdminChatAlertsQuery
} from '../../store/apiSlice';
import { ProductChatDrawer } from '../Production/ProductChatDrawer';
import AboutSoftwareDialog from '../AboutSoftwareDialog';
import { useResponsive } from '../../utils/responsive';
import {
  disablePushNotificationsOnLogout,
  enablePushNotifications,
  getNotificationPermissionState,
  isPushNotificationSupported,
  isSecureContextForPush,
  sendTestPushNotification,
  syncExistingPushSubscription,
  updateAppBadge
} from '../../utils/pushNotifications';

interface TopbarProps {
  handleDrawerToggle: () => void;
  drawerWidth: number;
}

const Topbar: React.FC<TopbarProps> = ({ handleDrawerToggle, drawerWidth }) => {
  const { isMobile } = useResponsive();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state: any) => state.auth.user);
  const isSuperAdmin = user?.role === 'admin' && (!user?.modulesAccess || user.modulesAccess.length === 0);
  const hasCrmAccess = isSuperAdmin || (Array.isArray(user?.modulesAccess) && user.modulesAccess.includes('/crm'));

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [notifAnchorEl, setNotifAnchorEl] = React.useState<null | HTMLElement>(null);
  const [activeNotifChat, setActiveNotifChat] = React.useState<any | null>(null);
  const [crmOpen, setCrmOpen] = React.useState(false);
  const [projectOpen, setProjectOpen] = React.useState(false);
  const [aboutOpen, setAboutOpen] = React.useState(false);
  const [notifPerm, setNotifPerm] = React.useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermissionState()
  );
  const [pushBusy, setPushBusy] = React.useState(false);
  const [pushToast, setPushToast] = React.useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'info' | 'warning' | 'error';
  }>({ open: false, message: '', severity: 'info' });

  const { data: chatAlertsData } = useGetAdminChatAlertsQuery(undefined, {
    skip: !user || user?.role === 'worker',
    pollingInterval: 30000,
    skipPollingIfUnfocused: true
  });
  const unreadAlerts = chatAlertsData?.alerts || [];
  const totalUnreadChats = chatAlertsData?.totalUnread || 0;

  React.useEffect(() => {
    setNotifPerm(getNotificationPermissionState());
    if (!user || user?.role === 'worker') return;
    void syncExistingPushSubscription().then((synced) => {
      if (synced) setNotifPerm('granted');
    });
  }, [user?.id, user?.role]);

  React.useEffect(() => {
    if (!user || user?.role === 'worker') {
      void updateAppBadge(0);
      return;
    }
    if (chatAlertsData && typeof chatAlertsData.totalUnread === 'number') {
      void updateAppBadge(chatAlertsData.totalUnread);
    }
  }, [user?.id, user?.role, chatAlertsData]);

  React.useEffect(() => {
    if (!user || user?.role === 'worker' || location.pathname === '/') return;
    const params = new URLSearchParams(location.search);
    if (params.get('openChat') !== '1' && !params.get('projectId')) return;

    const pId = params.get('projectId') || '';
    const sId = params.get('slabId') || pId;
    if (pId) {
      const matchedAlert = (chatAlertsData?.alerts || []).find((a: any) => String(a.projectId) === pId);
      setActiveNotifChat(
        matchedAlert || {
          projectId: pId,
          slabId: sId,
          projectName: 'Unnati Chat'
        }
      );
    }
    params.delete('openChat');
    params.delete('projectId');
    params.delete('slabId');
    const cleanSearch = params.toString();
    navigate(`${location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}`, { replace: true });
  }, [user?.id, user?.role, location.pathname, location.search, chatAlertsData, navigate]);

  React.useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !window.isSecureContext) {
      return;
    }
    const handleSwMessage = (event: MessageEvent) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'PUSH_RECEIVED') {
        dispatch(apiSlice.util.invalidateTags(['ProductChat']));
        if (typeof msg.payload?.unreadCount === 'number') {
          void updateAppBadge(msg.payload.unreadCount);
        }
      } else if (msg.type === 'OPEN_CHAT_ROOM') {
        const pId = msg.projectId ? String(msg.projectId) : '';
        const sId = msg.slabId ? String(msg.slabId) : pId;
        dispatch(apiSlice.util.invalidateTags(['ProductChat']));
        if (pId) {
          setNotifAnchorEl(null);
          const matchedAlert = (chatAlertsData?.alerts || []).find(
            (a: any) => String(a.projectId) === pId
          );
          setActiveNotifChat(
            matchedAlert || {
              projectId: pId,
              slabId: sId,
              projectName: 'Unnati Chat'
            }
          );
        } else {
          setNotifAnchorEl(null);
          navigate('/?openChat=1');
        }
      }
    };
    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', handleSwMessage);
  }, [dispatch, navigate, chatAlertsData]);

  const handleEnableMobilePush = async () => {
    setPushBusy(true);
    try {
      const res = await enablePushNotifications();
      setNotifPerm(getNotificationPermissionState());
      setPushToast({
        open: true,
        message:
          res.message ||
          (res.status === 'enabled' ? 'Mobile push alerts enabled!' : 'Could not enable alerts.'),
        severity:
          res.status === 'enabled'
            ? 'success'
            : res.status === 'denied' || res.status === 'unsupported'
            ? 'warning'
            : 'error'
      });
    } finally {
      setPushBusy(false);
    }
  };

  const handleSendTestPush = async () => {
    setPushBusy(true);
    try {
      const res = await sendTestPushNotification();
      setPushToast({
        open: true,
        message: res.message || (res.success ? 'Test notification sent!' : 'Failed to send test alert.'),
        severity: res.success ? 'success' : 'warning'
      });
    } catch {
      setPushToast({
        open: true,
        message: 'Could not send test notification.',
        severity: 'error'
      });
    } finally {
      setPushBusy(false);
    }
  };

  // Parse path to see if we are on a project/crm details page
  const match = location.pathname.match(/\/(crm|projects)\/([a-fA-F0-9-]+|[0-9a-fA-F]{24})/);
  const isProjectPage = !!match;
  const pageType = match ? match[1] : ''; // 'crm' or 'projects'
  const projectId = match ? match[2] : '';

  const { data: project } = useGetProjectByIdQuery(projectId, { skip: !projectId });

  const getStepIndex = (status: string) => {
    if (status === 'enquiry') return 0;
    if (status === 'design_sharing') return 1;
    if (status === 'quotation') return 2;
    if (status === 'advance_payment') return 3;
    if (status === 'shop_drawing') return 4;
    if (status === 'production' || status === 'work_order' || status === 'completed') return 5;
    return 0;
  };

  const dbStep = project ? getStepIndex(project.status) : 0;

  const renderMenuItem = (label: string, stepNumber: number, stepIndex: number, viewParam: number) => {
    const isDirectSkipped = project?.isDirectWorkOrder && stepIndex < 5;
    const isCompleted = !isDirectSkipped && dbStep > stepIndex;
    const isCurrent = dbStep === stepIndex;
    const targetPath = stepIndex < 4 ? `/crm/${projectId}` : `/projects/${projectId}`;

    return (
      <MenuItem
        key={label}
        onClick={() => {
          handleMenuClose();
          navigate(`${targetPath}?view=${viewParam}`);
        }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          minHeight: 44,
          whiteSpace: 'normal',
          py: 1.25,
          px: 2,
          mx: 1,
          my: 0.5,
          borderRadius: 2.5,
          bgcolor: isCurrent ? '#FFFDF5' : 'transparent',
          border: '1px solid',
          borderColor: isCurrent ? '#C89F5A' : 'transparent',
          transition: 'all 0.15s ease',
          '&:hover': {
            bgcolor: isCurrent ? '#FFF8EB' : '#F8FAFC',
            transform: 'translateX(2px)'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
          {isCompleted ? (
            <Avatar sx={{ width: 26, height: 26, bgcolor: '#ECFDF5', color: '#10B981', flexShrink: 0 }}>
              <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
            </Avatar>
          ) : isCurrent ? (
            <Avatar sx={{ width: 26, height: 26, bgcolor: '#FFF4E5', color: '#C89F5A', border: '1.5px solid #C89F5A', flexShrink: 0 }}>
              <RadioButtonCheckedRoundedIcon sx={{ fontSize: 18 }} />
            </Avatar>
          ) : (
            <Avatar sx={{ width: 26, height: 26, bgcolor: '#F1F5F9', color: '#94A3B8', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
              {stepNumber}
            </Avatar>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: isCurrent ? 700 : isCompleted ? 600 : 500,
                color: isCurrent ? '#1E293B' : isCompleted ? '#334155' : '#64748B',
                fontSize: '0.85rem'
              }}
            >
              {label}
            </Typography>
          </Box>
        </Box>

        {isCompleted ? (
          <Chip label="Completed" size="small" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, bgcolor: '#ECFDF5', color: '#059669', flexShrink: 0 }} />
        ) : isCurrent ? (
          <Chip label="In Progress" size="small" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800, bgcolor: '#FFF4E5', color: '#B38B36', border: '1px solid #FFE0B2', flexShrink: 0 }} />
        ) : isDirectSkipped ? (
          <Chip label="Skipped" size="small" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 600, bgcolor: '#F1F5F9', color: '#94A3B8', flexShrink: 0 }} />
        ) : null}
      </MenuItem>
    );
  };

  const [updateProject] = useUpdateProjectMutation();
  const isProjectActive = project ? ['shop_drawing', 'material_planning', 'production', 'work_order', 'completed'].includes(project.status) : false;

  // Edit Dates Dialog State
  const [isDateDialogOpen, setIsDateDialogOpen] = useState(false);
  const [dateFormData, setDateFormData] = useState({ startDate: '', deadline: '' });

  const handleOpenDateDialog = () => {
    handleMenuClose();
    setDateFormData({
      startDate: project?.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
      deadline: project?.deadline ? new Date(project.deadline).toISOString().split('T')[0] : ''
    });
    setIsDateDialogOpen(true);
  };

  const handleSaveDates = async () => {
    try {
      if (projectId) {
        await updateProject({
          id: projectId,
          data: {
            startDate: dateFormData.startDate ? new Date(dateFormData.startDate).toISOString() : undefined,
            deadline: dateFormData.deadline ? new Date(dateFormData.deadline).toISOString() : undefined
          }
        }).unwrap();
      }
      setIsDateDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    setCrmOpen(false);
    setProjectOpen(false);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleCrmToggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    setCrmOpen((prev) => !prev);
  };

  const handleProjectToggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    setProjectOpen((prev) => !prev);
  };

  const handleLogout = () => {
    handleMenuClose();
    void disablePushNotificationsOnLogout();
    dispatch(logout());
    navigate('/login');
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        width: { xs: '100%', md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
        backgroundColor: '#FFFFFF',
        color: '#1E293B',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        borderBottom: '1px solid #E2E8F0'
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: { xs: 1.25, sm: 2, md: 3 }, gap: 1, minHeight: { xs: 56, sm: 64 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.5 }, minWidth: 0 }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: { xs: 0.5, sm: 1 }, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Typography
              variant="h6"
              noWrap
              sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.3px', fontSize: { xs: '0.98rem', sm: '1.1rem' } }}
            >
              Unnati Arts
            </Typography>
            <Chip
              label="ERP v2.0"
              size="small"
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                bgcolor: '#FFF4E5',
                color: '#B38B36',
                fontWeight: 800,
                fontSize: '0.68rem',
                height: 20,
                border: '1px solid #FFE0B2',
                borderRadius: 1
              }}
            />
          </Box>
        </Box>

        {/* User Profile & Project Stepper Quick Trigger */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.5 }, minWidth: 0 }}>
          {isProjectPage && project && (
            <Chip
              icon={<LayersRoundedIcon sx={{ fontSize: '15px !important', color: '#B38B36 !important' }} />}
              label={`${project.projectId || 'Project'}: ${project.name || ''}`}
              size="small"
              onClick={handleMenuOpen}
              sx={{
                bgcolor: '#FFFDF5',
                color: '#1E293B',
                fontWeight: 700,
                fontSize: '0.78rem',
                border: '1px solid #C89F5A',
                cursor: 'pointer',
                display: { xs: 'none', sm: 'flex' },
                maxWidth: { sm: 180, md: 240, lg: 320 },
                overflow: 'hidden',
                '&:hover': { bgcolor: '#FFF4E5' }
              }}
            />
          )}

          {/* Global WhatsApp Chat Notifications Bell (for Admin & All Logged-in Staff) */}
          {user && user?.role !== 'worker' && (
            <Tooltip title={totalUnreadChats > 0 ? `${totalUnreadChats} Unread Chat Messages` : 'No unread messages'}>
              <IconButton
                onClick={(e) => setNotifAnchorEl(e.currentTarget)}
                sx={{
                  bgcolor: totalUnreadChats > 0 ? '#ECFDF5' : '#F8FAFC',
                  border: totalUnreadChats > 0 ? '1px solid #6EE7B7' : '1px solid #E2E8F0',
                  width: 40,
                  height: 40,
                  '&:hover': {
                    bgcolor: totalUnreadChats > 0 ? '#D1FAE5' : '#F1F5F9'
                  }
                }}
              >
                <Badge
                  badgeContent={totalUnreadChats}
                  max={99}
                  sx={{
                    '& .MuiBadge-badge': {
                      bgcolor: '#25D366',
                      color: '#FFFFFF',
                      fontWeight: 800,
                      fontSize: '0.68rem',
                      border: '2px solid #FFFFFF'
                    }
                  }}
                >
                  <NotificationsRoundedIcon
                    sx={{
                      fontSize: 21,
                      color: totalUnreadChats > 0 ? '#075E54' : '#64748B'
                    }}
                  />
                </Badge>
              </IconButton>
            </Tooltip>
          )}

          {/* Chat Notifications Popover */}
          <Menu
            anchorEl={notifAnchorEl}
            open={Boolean(notifAnchorEl)}
            onClose={() => setNotifAnchorEl(null)}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{
              paper: {
                sx: {
                  width: { xs: 'calc(100vw - 32px)', sm: 340 },
                  maxWidth: 'calc(100vw - 32px)',
                  maxHeight: 'min(440px, 80dvh)',
                  borderRadius: 3,
                  p: 0,
                  overflow: 'hidden',
                  boxShadow: '0 14px 36px rgba(0,0,0,0.14)',
                  border: '1px solid #E2E8F0'
                }
              }
            }}
          >
            <Box
              sx={{
                bgcolor: '#075E54',
                color: '#FFFFFF',
                px: 2,
                py: 1.35,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <MarkChatUnreadRoundedIcon fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  Chat Notifications
                </Typography>
              </Box>
              <Chip
                label={totalUnreadChats > 0 ? `${totalUnreadChats} Unread` : 'All Seen'}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  bgcolor: totalUnreadChats > 0 ? '#25D366' : 'rgba(255,255,255,0.2)',
                  color: '#FFFFFF'
                }}
              />
            </Box>

            {/* Mobile Push & App Badge Control Bar */}
            <Box
              sx={{
                px: 1.75,
                py: 1,
                bgcolor:
                  notifPerm === 'granted'
                    ? '#F0FDF4'
                    : notifPerm === 'denied' || !isSecureContextForPush()
                    ? '#FFF7ED'
                    : '#EFF6FF',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap'
              }}
            >
              {notifPerm === 'granted' ? (
                <>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                    <NotificationsActiveRoundedIcon sx={{ fontSize: 16, color: '#15803D', flexShrink: 0 }} />
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#15803D' }}>
                      Mobile Push &amp; Icon Badge Active
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={pushBusy}
                    onClick={handleSendTestPush}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      py: 0.25,
                      px: 1,
                      minHeight: 28,
                      borderColor: '#86EFAC',
                      color: '#15803D',
                      bgcolor: '#FFFFFF'
                    }}
                  >
                    {pushBusy ? 'Sending...' : 'Test Alert'}
                  </Button>
                </>
              ) : notifPerm === 'denied' ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <NotificationsOffRoundedIcon sx={{ fontSize: 16, color: '#C2410C', flexShrink: 0 }} />
                  <Typography variant="caption" sx={{ fontWeight: 600, color: '#9A3412' }}>
                    Alerts blocked in browser/app settings
                  </Typography>
                </Box>
              ) : !isPushNotificationSupported() ? (
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#9A3412' }}>
                  {!isSecureContextForPush()
                    ? 'Open over HTTPS (live domain) or localhost for mobile push.'
                    : 'On iPhone, tap Share → Add to Home Screen first for push alerts.'}
                </Typography>
              ) : (
                <>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#1D4ED8', flex: 1, minWidth: 140 }}>
                    Get Unnati Chat alerts &amp; app icon badge on phone
                  </Typography>
                  <Button
                    size="small"
                    variant="contained"
                    disabled={pushBusy}
                    onClick={handleEnableMobilePush}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 800,
                      fontSize: '0.74rem',
                      py: 0.35,
                      px: 1.25,
                      minHeight: 30,
                      bgcolor: '#075E54',
                      '&:hover': { bgcolor: '#064E46' }
                    }}
                  >
                    {pushBusy ? 'Enabling...' : 'Enable Alerts'}
                  </Button>
                </>
              )}
            </Box>

            <Box sx={{ maxHeight: 360, overflowY: 'auto', p: 1 }}>
              {unreadAlerts.length === 0 ? (
                <Box sx={{ py: 4, px: 2, textAlign: 'center' }}>
                  <DoneAllRoundedIcon sx={{ fontSize: 34, color: '#0284C7', mb: 0.75 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                    You're all caught up
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    No unread messages across active work orders.
                  </Typography>
                </Box>
              ) : (
                unreadAlerts.map((alert: any) => (
                  <MenuItem
                    key={alert.projectId || alert.slabId}
                    onClick={() => {
                      setNotifAnchorEl(null);
                      setActiveNotifChat(alert);
                    }}
                    sx={{
                      borderRadius: 2,
                      p: 1.25,
                      mb: 0.5,
                      alignItems: 'flex-start',
                      gap: 1.25,
                      whiteSpace: 'normal',
                      '&:hover': { bgcolor: '#F0FDF4' }
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        bgcolor: '#DCFCE7',
                        color: '#075E54',
                        fontWeight: 800,
                        fontSize: '0.88rem',
                        mt: 0.25
                      }}
                    >
                      {(alert.clientName || alert.projectName || 'C').charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle2" noWrap sx={{ fontWeight: 800, color: '#1E293B', fontSize: '0.84rem' }}>
                          {alert.clientName || alert.projectName}
                        </Typography>
                        <Chip
                          label={alert.unreadCount}
                          size="small"
                          sx={{
                            height: 18,
                            minWidth: 20,
                            fontSize: '0.67rem',
                            fontWeight: 800,
                            bgcolor: '#25D366',
                            color: '#FFFFFF'
                          }}
                        />
                      </Box>
                      <Typography variant="caption" noWrap sx={{ display: 'block', color: '#64748B', fontWeight: 600 }}>
                        {alert.workOrderId ? `[${alert.workOrderId}] ` : ''}
                        {alert.projectName}
                      </Typography>
                      <Typography variant="caption" noWrap sx={{ display: 'block', color: '#334155', mt: 0.25 }}>
                        <strong style={{ color: '#075E54' }}>{alert.lastSenderName}:</strong> {alert.lastMessage}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))
              )}
            </Box>
          </Menu>

          <Tooltip title="Account & Navigation Menu">
            <Button
              onClick={handleMenuOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 0.5, sm: 1.25 },
                textTransform: 'none',
                p: 0.5,
                pl: { xs: 0.5, sm: 1.25 },
                pr: { xs: 0.75, sm: 1.5 },
                minWidth: 0,
                borderRadius: 4,
                bgcolor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                transition: 'all 0.2s ease',
                '&:hover': { bgcolor: '#F1F5F9', borderColor: '#CBD5E1' }
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: '#C89F5A',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'flex' }, flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', minWidth: 0 }}>
                <Typography variant="body2" noWrap sx={{ fontWeight: 700, color: '#1E293B', lineHeight: 1.1, fontSize: '0.82rem', maxWidth: { sm: 130, md: 180 } }}>
                  {user?.name || 'User Account'}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', lineHeight: 1, fontSize: '0.7rem' }}>
                  {user?.role === 'admin' ? 'Administrator' : 'Staff'}
                </Typography>
              </Box>
              <ExpandMore sx={{ fontSize: 18, color: '#64748B' }} />
            </Button>
          </Tooltip>

          {/* User & Project Navigation Popover Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{
              paper: {
                sx: {
                  width: { xs: 'calc(100vw - 32px)', sm: 360 },
                  maxWidth: 'calc(100vw - 32px)',
                  maxHeight: '88dvh',
                  borderRadius: 3.5,
                  p: 0.5,
                  boxShadow: '0 12px 36px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06)',
                  border: '1px solid #E2E8F0'
                }
              }
            }}
          >
            {/* User Profile Card Header */}
            <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2.5, m: 1, mb: 1.5, border: '1px solid #E2E8F0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar sx={{ width: 44, height: 44, bgcolor: '#C89F5A', color: '#FFF', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0 }}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </Avatar>
                <Box sx={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
                  <Typography variant="body1" noWrap sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>
                    {user?.name || 'Logged User'}
                  </Typography>
                  <Typography variant="caption" noWrap sx={{ color: '#64748B', display: 'block' }}>
                    {user?.email || 'admin@unnatiarts.com'}
                  </Typography>
                  <Chip
                    icon={<ShieldRoundedIcon sx={{ fontSize: '13px !important', color: '#B38B36 !important' }} />}
                    label={user?.role === 'admin' ? 'Super Administrator' : 'Staff Member'}
                    size="small"
                    sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, mt: 0.5, bgcolor: '#FFF4E5', color: '#B38B36' }}
                  />
                </Box>
              </Box>
            </Box>

            {isProjectPage && (
              <>
                {/* Back / Return Action Button */}
                {isProjectActive ? (
                  <>
                    {(pageType === 'crm' || location.search.includes('view=')) && (
                      <MenuItem
                        onClick={() => {
                          handleMenuClose();
                          navigate(`/projects/${projectId}`);
                        }}
                        sx={{
                          mx: 1,
                          mb: 0.75,
                          minHeight: 44,
                          whiteSpace: 'normal',
                          borderRadius: 2,
                          bgcolor: '#FFFDF5',
                          color: '#B38B36',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          border: '1.5px solid #C89F5A',
                          '&:hover': { bgcolor: '#FFF4E5' }
                        }}
                      >
                        <ArrowBackRoundedIcon sx={{ fontSize: 18, mr: 1, color: '#B38B36' }} />
                        Back to Active Work Order
                      </MenuItem>
                    )}
                    <MenuItem
                      onClick={() => {
                        handleMenuClose();
                        navigate('/projects');
                      }}
                      sx={{
                        mx: 1,
                        mb: 1,
                        minHeight: 44,
                        whiteSpace: 'normal',
                        borderRadius: 2,
                        color: '#64748B',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        '&:hover': { bgcolor: '#F8FAFC', color: '#1E293B' }
                      }}
                    >
                      <ExitToAppRoundedIcon sx={{ fontSize: 16, mr: 1 }} />
                      Exit to All Work Orders
                    </MenuItem>
                  </>
                ) : (
                  <>
                    {location.search.includes('view=') && (
                      <MenuItem
                        onClick={() => {
                          handleMenuClose();
                          navigate(`/crm/${projectId}`);
                        }}
                        sx={{
                          mx: 1,
                          mb: 0.75,
                          minHeight: 44,
                          whiteSpace: 'normal',
                          borderRadius: 2,
                          bgcolor: '#FFFDF5',
                          color: '#B38B36',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          border: '1.5px solid #C89F5A',
                          '&:hover': { bgcolor: '#FFF4E5' }
                        }}
                      >
                        <ArrowBackRoundedIcon sx={{ fontSize: 18, mr: 1, color: '#B38B36' }} />
                        Back to Current Enquiry Stage
                      </MenuItem>
                    )}
                    <MenuItem
                      onClick={() => {
                        handleMenuClose();
                        navigate('/crm');
                      }}
                      sx={{
                        mx: 1,
                        mb: 1,
                        minHeight: 44,
                        whiteSpace: 'normal',
                        borderRadius: 2,
                        color: '#64748B',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        '&:hover': { bgcolor: '#F8FAFC', color: '#1E293B' }
                      }}
                    >
                      <ExitToAppRoundedIcon sx={{ fontSize: 16, mr: 1 }} />
                      Exit to Enquiries Pipeline
                    </MenuItem>
                  </>
                )}

                {/* CRM 4-Step Stepper */}
                {hasCrmAccess && (
                  <Box sx={{ mb: 1 }}>
                    <Box
                      onClick={handleCrmToggle}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        minHeight: 44,
                        px: 2,
                        py: 1,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: '#F8FAFC' }
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        CRM Pipeline Flow (Steps 1–4)
                      </Typography>
                      {crmOpen ? <ExpandLess sx={{ fontSize: 18, color: '#94A3B8' }} /> : <ExpandMore sx={{ fontSize: 18, color: '#94A3B8' }} />}
                    </Box>

                    <Collapse in={crmOpen} timeout="auto" unmountOnExit>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        {renderMenuItem('1. Enquiry Details', 1, 0, 0)}
                        {renderMenuItem('2. Reference Design', 2, 1, 1)}
                        {renderMenuItem('3. Costing & Quotation', 3, 2, 2)}
                        {renderMenuItem('4. Advance Payment', 4, 3, 3)}
                      </Box>
                    </Collapse>
                  </Box>
                )}

                {/* Production 3-Step Stepper */}
                {(isProjectActive || pageType === 'projects') && (
                  <Box sx={{ mb: 1 }}>
                    <Divider sx={{ my: 1 }} />
                    <Box
                      onClick={handleProjectToggle}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        minHeight: 44,
                        px: 2,
                        py: 1,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: '#F8FAFC' }
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        Production Execution (Steps 5–6)
                      </Typography>
                      {projectOpen ? <ExpandLess sx={{ fontSize: 18, color: '#94A3B8' }} /> : <ExpandMore sx={{ fontSize: 18, color: '#94A3B8' }} />}
                    </Box>

                    <Collapse in={projectOpen} timeout="auto" unmountOnExit>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <MenuItem
                          onClick={handleOpenDateDialog}
                          sx={{
                            mx: 1,
                            my: 0.5,
                            minHeight: 44,
                            whiteSpace: 'normal',
                            borderRadius: 2,
                            py: 1,
                            px: 2,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: '#475569',
                            '&:hover': { bgcolor: '#F8FAFC' }
                          }}
                        >
                          <EventRoundedIcon sx={{ fontSize: 18, color: '#C89F5A' }} />
                          Project Start & End Dates
                        </MenuItem>
                        {renderMenuItem('5. Shop Drawing & Approval', 5, 4, 4)}
                        {renderMenuItem('6. Production Tracking', 6, 5, 5)}
                      </Box>
                    </Collapse>
                  </Box>
                )}

                {/* Back to Active Step bottom quick link */}
                {location.search.includes('view=') && (
                  <>
                    <Divider sx={{ my: 1 }} />
                    <MenuItem
                      onClick={() => {
                        handleMenuClose();
                        navigate(isProjectActive ? `/projects/${projectId}` : `/crm/${projectId}`);
                      }}
                      sx={{
                        mx: 1,
                        my: 0.5,
                        minHeight: 44,
                        whiteSpace: 'normal',
                        borderRadius: 2,
                        bgcolor: '#EEF2FF',
                        color: '#4F46E5',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        '&:hover': { bgcolor: '#E0E7FF' }
                      }}
                    >
                      <ArrowForwardRoundedIcon sx={{ fontSize: 16, mr: 1 }} />
                      {isProjectActive ? 'Back to Active Work Order' : 'Back to Current Active Stage'}
                    </MenuItem>
                  </>
                )}
                <Divider sx={{ my: 1 }} />
              </>
            )}

            {/* About Software Action */}
            <MenuItem
              onClick={() => {
                handleMenuClose();
                setAboutOpen(true);
              }}
              sx={{
                mx: 1,
                my: 0.5,
                minHeight: 44,
                whiteSpace: 'normal',
                borderRadius: 2,
                color: '#25364A',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                '&:hover': { bgcolor: '#F7F1E6', color: '#A17C3D' }
              }}
            >
              <InfoOutlinedIcon sx={{ fontSize: 18, color: '#AD873E' }} />
              About Software
            </MenuItem>

            <Divider sx={{ my: 0.5, mx: 1, borderColor: '#F0EDE7' }} />

            {/* Logout Action */}
            <MenuItem
              onClick={handleLogout}
              sx={{
                mx: 1,
                my: 0.5,
                minHeight: 44,
                whiteSpace: 'normal',
                borderRadius: 2,
                color: '#EF4444',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                '&:hover': { bgcolor: '#FEF2F2' }
              }}
            >
              <LogoutRoundedIcon sx={{ fontSize: 18 }} />
              Sign Out
            </MenuItem>
          </Menu>
        </Box>

        {/* Project Dates Dialog */}
        <Dialog
          open={isDateDialogOpen}
          onClose={() => setIsDateDialogOpen(false)}
          maxWidth="sm"
          fullWidth
          fullScreen={isMobile}
          slotProps={{
            paper: {
              sx: {
                borderRadius: { xs: 0, sm: 3.5 },
                boxShadow: '0 20px 40px rgba(0,0,0,0.12)'
              }
            }
          }}
        >
          <DialogTitle sx={{ fontWeight: 800, color: '#1E293B' }}>Edit Project Dates & Timeline</DialogTitle>
          <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                label="Project Start Date"
                type="date"
                fullWidth
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
                value={dateFormData.startDate}
                onChange={(e) => setDateFormData({ ...dateFormData, startDate: e.target.value })}
              />
              <TextField
                label="Project Deadline / Delivery Date"
                type="date"
                fullWidth
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
                value={dateFormData.deadline}
                onChange={(e) => setDateFormData({ ...dateFormData, deadline: e.target.value })}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: '#F8FAFC' }}>
            <Button onClick={() => setIsDateDialogOpen(false)} sx={{ color: '#64748B', fontWeight: 600, textTransform: 'none', minHeight: 42, width: { xs: '100%', sm: 'auto' } }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveDates}
              sx={{
                bgcolor: '#C89F5A',
                color: '#FFF',
                fontWeight: 700,
                borderRadius: 2,
                textTransform: 'none',
                minHeight: 42,
                width: { xs: '100%', sm: 'auto' },
                '&:hover': { bgcolor: '#B38B36' }
              }}
            >
              Save Timeline
            </Button>
          </DialogActions>
        </Dialog>
        {/* Chat Drawer triggered from Topbar Notification Bell */}
        {activeNotifChat && (
          <ProductChatDrawer
            open={Boolean(activeNotifChat)}
            onClose={() => setActiveNotifChat(null)}
            slab={{
              id: activeNotifChat.slabId || activeNotifChat.projectId,
              name: activeNotifChat.clientName || activeNotifChat.projectName,
              clientName: activeNotifChat.clientName,
              customerPhoto: activeNotifChat.customerPhoto,
              projectId: activeNotifChat.projectId
            }}
            projectId={activeNotifChat.projectId}
            projectName={`${activeNotifChat.workOrderId ? `[${activeNotifChat.workOrderId}] ` : ''}${activeNotifChat.projectName || ''}`}
            onOpenOrder={() => {
              const pid = activeNotifChat.projectId;
              setActiveNotifChat(null);
              if (pid) navigate(`/projects/${pid}`);
            }}
          />
        )}

        <Snackbar
          open={pushToast.open}
          autoHideDuration={4500}
          onClose={() => setPushToast((prev) => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity={pushToast.severity}
            variant="filled"
            onClose={() => setPushToast((prev) => ({ ...prev, open: false }))}
            sx={{ fontWeight: 700, borderRadius: 2 }}
          >
            {pushToast.message}
          </Alert>
        </Snackbar>

        <AboutSoftwareDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
