import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Avatar,
  Chip,
  Alert,
  Grid
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import CameraswitchIcon from '@mui/icons-material/Cameraswitch';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import PersonIcon from '@mui/icons-material/Person';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import EditIcon from '@mui/icons-material/Edit';
import LayersIcon from '@mui/icons-material/Layers';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';

import {
  useGetMachinesQuery,
  useUploadFilesMutation,
  useQuickCompletePieceMutation,
  useQuickEditPieceLogMutation,
  useLazyGetQuickPieceDetailsQuery
} from '../../store/apiSlice';
import { useResponsive } from '../../utils/responsive';
import { formatStageDisplayLabel } from '../../utils/stageLabels';

interface QuickPieceActionDialogProps {
  open: boolean;
  onClose: () => void;
  slab: any;
  mode: 'add' | 'edit';
  onSuccess?: (msg: string) => void;
  onError?: (msg: string) => void;
}

const STAGE_CONFIG: { [key: string]: { label: string; icon: any; color: string; bg: string } } = {
  'Production': { label: 'Production', icon: <PrecisionManufacturingIcon sx={{ fontSize: 18 }} />, color: '#059669', bg: '#ECFDF5' },
  'Bridge Cutting': { label: 'Bridge Cutting', icon: <PrecisionManufacturingIcon sx={{ fontSize: 18 }} />, color: '#0284C7', bg: '#F0F9FF' },
  'Polishing - Honed': { label: 'Polishing (Honed)', icon: <AutoFixHighIcon sx={{ fontSize: 18 }} />, color: '#D97706', bg: '#FFFBEB' },
  'Polishing - Mirror': { label: 'Polishing (Mirror)', icon: <AutoFixHighIcon sx={{ fontSize: 18 }} />, color: '#D97706', bg: '#FFFBEB' },
  'Polishing': { label: 'Polishing', icon: <AutoFixHighIcon sx={{ fontSize: 18 }} />, color: '#D97706', bg: '#FFFBEB' },
  'Packing': { label: 'Packing', icon: <Inventory2Icon sx={{ fontSize: 18 }} />, color: '#9333EA', bg: '#FDF4FF' },
  'Dispatch': { label: 'Dispatch', icon: <LocalShippingIcon sx={{ fontSize: 18 }} />, color: '#0284C7', bg: '#EFF6FF' }
};

const dropdownMenuProps = {
  autoFocus: false,
  disableAutoFocus: true,
  disableAutoFocusItem: true,
  disableEnforceFocus: true,
  anchorOrigin: {
    vertical: 'bottom' as const,
    horizontal: 'left' as const,
  },
  transformOrigin: {
    vertical: 'top' as const,
    horizontal: 'left' as const,
  },
  PaperProps: {
    sx: {
      maxHeight: 280,
      maxWidth: 'calc(100vw - 24px)',
      borderRadius: 2.5,
      boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
      mt: 1
    }
  }
};

const formatForDateTimeLocal = (date: Date = new Date()) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const MM = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
};

export const QuickPieceActionDialog: React.FC<QuickPieceActionDialogProps> = ({
  open,
  onClose,
  slab,
  mode,
  onSuccess,
  onError
}) => {
  const { isMobile } = useResponsive();
  const { data: machines = [], isLoading: isMachinesLoading } = useGetMachinesQuery();
  const [uploadFiles, { isLoading: isUploading }] = useUploadFilesMutation();
  const [quickCompletePiece, { isLoading: isCompleting }] = useQuickCompletePieceMutation();
  const [quickEditPieceLog, { isLoading: isEditing }] = useQuickEditPieceLogMutation();
  const [getQuickPieceDetails, { isLoading: isFetchingDetails }] = useLazyGetQuickPieceDetailsQuery();

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Live Webcam state & refs
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [isCameraCapturing, setIsCameraCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Stop camera tracks cleanly
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCameraOpen(false);
  };

  // Turn on live camera (desktop webcam or mobile environment camera)
  const startCamera = async (facing: 'environment' | 'user' = 'environment') => {
    try {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } }
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      setCameraStream(stream);
      setCameraFacing(facing);
      setIsCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 150);
    } catch (err: any) {
      console.warn('Camera getUserMedia failed:', err);
      onError?.('Camera could not be accessed. Please check permissions or upload from files.');
    }
  };

  // Auto clean-up camera when dialog closes or unmounts
  useEffect(() => {
    if (!open) {
      stopCamera();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  // Capture current frame from webcam
  const captureCameraPhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsCameraCapturing(true);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      async (blob) => {
        if (blob) {
          const fileName = `Piece_Proof_${Date.now()}.jpg`;
          const file = new File([blob], fileName, { type: 'image/jpeg' });
          stopCamera();

          const formData = new FormData();
          formData.append('files', file);
          try {
            const res = await uploadFiles(formData).unwrap();
            if (res?.success && res.urls?.length > 0) {
              setPhotoUrl(res.urls[0]);
            } else {
              onError?.('Failed to upload captured photo');
            }
          } catch (err: any) {
            onError?.(err?.data?.message || err?.message || 'Error uploading photo');
          } finally {
            setIsCameraCapturing(false);
          }
        } else {
          setIsCameraCapturing(false);
        }
      },
      'image/jpeg',
      0.92
    );
  };

  const availableStages = useMemo(() => {
    const req = Array.isArray(slab?.requiredStages) ? slab.requiredStages : [];
    const list: string[] = ['Production'];
    if (req.includes('Bridge Cutting')) {
      list.push('Bridge Cutting');
    }
    if (req.includes('Polishing - Honed')) list.push('Polishing - Honed');
    if (req.includes('Polishing - Mirror')) list.push('Polishing - Mirror');
    if (!req.includes('Polishing - Honed') && !req.includes('Polishing - Mirror')) {
      list.push('Polishing');
    }
    return list;
  }, [slab]);

  const [selectedPieceId, setSelectedPieceId] = useState<string>('');
  const [selectedStage, setSelectedStage] = useState<string>('');
  const [machineId, setMachineId] = useState<string>('');
  const [driverName, setDriverName] = useState<string>('');
  const [startTime, setStartTime] = useState<string>(() => formatForDateTimeLocal());
  const [endTime, setEndTime] = useState<string>(() => formatForDateTimeLocal());
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');

  // Editable Piece Specifications
  const [pieceName, setPieceName] = useState<string>('');
  const [length, setLength] = useState<string>('');
  const [width, setWidth] = useState<string>('');
  const [thickness, setThickness] = useState<string>('');
  const [unit, setUnit] = useState<string>('inch');
  const [pieceStatus, setPieceStatus] = useState<string>('completed');
  const [slabName, setSlabName] = useState<string>('');

  const getPieceId = (p: any): string => String(p?.id || p?._id || '');

  // Helper to parse dimensions from size strings
  const parseDims = (str: string) => {
    let l = '';
    let w = '';
    let t = '';
    let u = 'inch';
    if (str) {
      const lMatch = str.match(/(\d+(?:\.\d+)?)\s*L/i) || str.match(/^(\d+(?:\.\d+)?)/);
      const wMatch = str.match(/(\d+(?:\.\d+)?)\s*W/i) || str.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
      const tMatch = str.match(/\|\s*(\d+(?:\.\d+)?)\s*MM/i) || str.match(/(\d+(?:\.\d+)?)\s*MM/i);
      if (lMatch) l = lMatch[1];
      if (wMatch) w = wMatch[1];
      if (tMatch) t = tMatch[1];

      const pStr = str.toLowerCase();
      const pBeforePipe = (pStr.split('|')[0].split('(')[0] || '');
      if (pBeforePipe.includes('inch') || pBeforePipe.includes('"') || pStr.includes('(inch)') || pStr.includes('inches')) {
        u = 'inch';
      } else if (pBeforePipe.includes('feet') || /\bft\b/.test(pBeforePipe) || pBeforePipe.includes("'") || pStr.includes('(feet)') || pStr.includes('(ft)')) {
        u = 'feet';
      } else if (/\bmm\b/.test(pBeforePipe) || pStr.includes('(mm)')) {
        u = 'mm';
      }
    }
    return { l, w, t, u };
  };

  // Helper to check if a stage is done for a piece
  const checkStageDone = (piece: any, stageKey: string): boolean => {
    if (!piece) return false;
    if (piece.status === 'pending' || piece.status === 'not_started') return false;
    const norm = stageKey.split(' - ')[0].replace(' Work', '').trim().toLowerCase();

    // Check piece.logs
    if (piece.logs && Array.isArray(piece.logs) && piece.logs.length > 0) {
      const hasLog = piece.logs.some((l: any) => {
        const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim().toLowerCase();
        const matchesStage = lStage === norm || lStage.startsWith(norm) || norm.startsWith(lStage);
        const isApprovedOrDone = !l.status || ['completed', 'approved', 'done'].includes(String(l.status).toLowerCase());
        return matchesStage && isApprovedOrDone;
      });
      if (hasLog) return true;
    }

    // Check piece stage progress
    const BASE_STAGES = ['production', 'bridge cutting', 'polishing', 'packing', 'dispatch'];
    const pStage = (piece.stage || '').split(' - ')[0].replace(' Work', '').trim().toLowerCase();
    const pIdx = BASE_STAGES.indexOf(pStage);
    const targetIdx = BASE_STAGES.indexOf(norm);

    if (pIdx > targetIdx) return true;
    if (pIdx === targetIdx && (['completed', 'approved', 'done'].includes(String(piece.status || '').toLowerCase()))) {
      return true;
    }

    return false;
  };

  // Get current selected piece object
  const currentPiece = useMemo(() => {
    if (!slab?.pieces || !selectedPieceId) return null;
    if (selectedPieceId === 'new') return null;
    return slab.pieces.find((p: any) => getPieceId(p) === selectedPieceId) || null;
  }, [slab, selectedPieceId]);

  // Filter out stages that are already completed for the selected piece
  const pendingStages = useMemo(() => {
    if (mode === 'edit' || pieceStatus === 'pending') {
      return availableStages;
    }
    if (selectedPieceId === 'new') {
      return availableStages;
    }
    if (!currentPiece) {
      return availableStages;
    }
    const rem = availableStages.filter(stg => !checkStageDone(currentPiece, stg));
    return rem.length > 0 ? rem : availableStages;
  }, [availableStages, currentPiece, selectedPieceId, mode, pieceStatus]);

  const isPolishing = selectedStage?.startsWith('Polishing') || selectedStage === 'Polishing';

  const populateFieldsForPieceAndStage = (p: any, stageToLoad: string) => {
    if (!p) return;
    const normStg = (stageToLoad || 'Production').split(' - ')[0].replace(' Work', '').trim().toLowerCase();
    const pieceLogsList = (p.logs && Array.isArray(p.logs))
      ? p.logs.filter((l: any) => String(l.stage || '').toLowerCase().startsWith(normStg))
      : [];
    const latestPieceLog = pieceLogsList[0] || pieceLogsList[pieceLogsList.length - 1];

    if (latestPieceLog?.machineId) setMachineId(latestPieceLog.machineId);
    else setMachineId('');
    if (latestPieceLog?.driverName) setDriverName(latestPieceLog.driverName);
    else setDriverName('');
    if (latestPieceLog?.startTime) {
      setStartTime(formatForDateTimeLocal(new Date(latestPieceLog.startTime)));
    } else {
      setStartTime(formatForDateTimeLocal());
    }
    setEndTime(formatForDateTimeLocal());
    if (latestPieceLog?.startPhotoUrl || latestPieceLog?.endPhotoUrl) {
      setPhotoUrl(latestPieceLog.endPhotoUrl || latestPieceLog.startPhotoUrl);
    } else {
      setPhotoUrl('');
    }
    if (latestPieceLog?.remarks) setRemarks(latestPieceLog.remarks);
    else setRemarks('');
  };

  // When user selects a piece, populate dimensions & pick its first pending stage
  const handlePieceSelect = (pId: string) => {
    setSelectedPieceId(pId);
    if (pId && pId !== 'new') {
      const p = slab?.pieces?.find((x: any) => getPieceId(x) === pId);
      if (p) {
        setPieceName(p.productName || p.name || `Piece #${p.pieceNumber}`);
        const parsed = parseDims(p.size || slab?.size || '');
        setLength(parsed.l);
        setWidth(parsed.w);
        setThickness(parsed.t);
        setUnit(parsed.u || 'inch');
        setPieceStatus('completed');

        const isProdDone = checkStageDone(p, 'Production');
        let nextStage = 'Production';
        if (isProdDone) {
          const rem = availableStages.filter(stg => !checkStageDone(p, stg));
          nextStage = rem.length > 0 ? rem[0] : (availableStages[availableStages.length - 1] || 'Production');
        }
        setSelectedStage(nextStage);
        populateFieldsForPieceAndStage(p, nextStage);
      }
    } else if (pId === 'new') {
      setPieceName(`${slab?.name || 'Slab'} Piece ${(slab?.pieces?.length || 0) + 1}`);
      const parsed = parseDims(slab?.size || '');
      setLength(parsed.l);
      setWidth(parsed.w);
      setThickness(parsed.t);
      setUnit(parsed.u || 'inch');
      setPieceStatus('completed');
      setMachineId('');
      setDriverName('');
      setStartTime(formatForDateTimeLocal());
      setEndTime(formatForDateTimeLocal());
      setPhotoUrl('');
      setRemarks('');
      setSelectedStage(availableStages[0] || 'Production');
    } else {
      setPieceName('');
      setLength('');
      setWidth('');
      setThickness('');
      setUnit('inch');
      setPieceStatus('completed');
      setSelectedStage('');
    }
  };

  // Available pieces to choose: show all slab pieces so user can complete or edit any piece
  const availablePieces = useMemo(() => {
    if (!slab?.pieces || !Array.isArray(slab.pieces)) return [];
    return slab.pieces;
  }, [slab]);

  // Clean reset: ALWAYS start completely empty so NOTHING is selected automatically!
  useEffect(() => {
    if (open) {
      setSelectedPieceId('');
      setSelectedStage('');
      setMachineId('');
      setDriverName('');
      setPhotoUrl('');
      setRemarks('');
      setPieceName('');
      setLength('');
      setWidth('');
      setThickness('');
      setUnit('inch');
      setPieceStatus('completed');
      setSlabName(slab?.name || '');
    }
  }, [open, slab?.id, mode]);

  // Handle Photo Upload (Common for Camera and File Picker)
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('files', file);

    try {
      const res = await uploadFiles(formData).unwrap();
      if (res?.success && res.urls?.length > 0) {
        setPhotoUrl(res.urls[0]);
      } else {
        onError?.('Failed to upload photo');
      }
    } catch (err: any) {
      onError?.(err?.data?.message || err?.message || 'Error uploading photo');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!slab?.id) return;

    const l = parseFloat(length) || 0;
    const w = parseFloat(width) || 0;
    const t = parseFloat(thickness) || 0;
    const u = unit || 'inch';
    const isFt = u === 'feet';
    const isMM = u === 'mm';
    const unitLabel = isFt ? 'Feet' : (isMM ? 'MM' : 'Inch');
    const area = isFt ? l * w : isMM ? (l * w) / 92903.04 : (l * w) / 144;
    const sizeFormatted = (l > 0 && w > 0)
      ? `${l}L x ${w}W ${unitLabel}${t ? ` | ${t}MM` : ''} (${area.toFixed(2)} Sq.Ft)`
      : undefined;

    // Validate piece area against parent slab limit
    if (l > 0 && w > 0 && slab?.size) {
      const parseAreaSqFt = (str?: string): number => {
        if (!str) return 0;
        const expM = String(str).match(/([\d.]+)\s*Sq\.?Ft/i);
        if (expM && expM[1]) return parseFloat(expM[1]) || 0;
        const p = parseDims(str);
        const pl = parseFloat(p.l) || 0;
        const pw = parseFloat(p.w) || 0;
        if (pl <= 0 || pw <= 0) return 0;
        return p.u === 'feet' ? (pl * pw) : (p.u === 'mm' ? (pl * pw) / 92903.04 : (pl * pw) / 144);
      };
      const roundedSlabArea = Math.round(parseAreaSqFt(slab.size) * 100) / 100;
      if (roundedSlabArea > 0) {
        const otherArea = Math.round(
          (slab.pieces || [])
            .filter((p: any) => getPieceId(p) !== selectedPieceId)
            .reduce((acc: number, p: any) => acc + parseAreaSqFt(p.size), 0) * 100
        ) / 100;
        const totalArea = Math.round((otherArea + area) * 100) / 100;
        if (totalArea > roundedSlabArea + 0.01) {
          alert(
            `Total size exceeds allowed slab limit!\n` +
            `Allowed: ${roundedSlabArea.toFixed(2)} Sq.Ft\n` +
            `You are making: ${totalArea.toFixed(2)} Sq.Ft\n` +
            `Please reduce: ${(totalArea - roundedSlabArea).toFixed(2)} Sq.Ft`
          );
          return;
        }
      }
    }

    try {
      if (mode === 'add') {
        const res = await quickCompletePiece({
          slabId: slab.id,
          pieceId: selectedPieceId || undefined,
          productName: pieceName.trim() || undefined,
          size: sizeFormatted,
          status: pieceStatus, // 'completed' or 'pending'
          machineId: machineId || undefined,
          driverName: driverName.trim() || undefined,
          startTime: startTime ? new Date(startTime).toISOString() : undefined,
          endTime: new Date().toISOString(),
          photoUrl: photoUrl || undefined,
          stage: selectedStage || 'Production',
          remarks: remarks.trim() || undefined,
          slabName: slabName.trim() && slabName.trim() !== slab.name ? slabName.trim() : undefined
        }).unwrap();

        onSuccess?.(res?.message || (pieceStatus === 'completed' ? `${selectedStage || 'Production'} marked as completed!` : 'Piece updated to Not Started'));
      } else {
        const res = await quickEditPieceLog({
          slabId: slab.id,
          pieceId: selectedPieceId || undefined,
          productName: pieceName.trim() || undefined,
          size: sizeFormatted,
          status: pieceStatus,
          machineId: machineId || undefined,
          driverName: driverName.trim() || undefined,
          startTime: startTime ? new Date(startTime).toISOString() : undefined,
          endTime: new Date().toISOString(),
          photoUrl: photoUrl || undefined,
          remarks: remarks.trim() || undefined
        }).unwrap();

        onSuccess?.(res?.message || 'Piece details updated successfully!');
      }
      onClose();
    } catch (err: any) {
      onError?.(err?.data?.message || err?.message || 'Failed to save piece action');
    }
  };

  const isSubmitting = isCompleting || isEditing;

  return (
    <>
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={isMobile}
      slotProps={{
        paper: {
          sx: {
            borderRadius: { xs: 0, sm: 4 },
            p: { xs: 0, sm: 1 },
            height: { xs: '100dvh', sm: 'auto' },
            maxHeight: { xs: '100dvh', sm: '92dvh' },
            boxShadow: '0 24px 48px rgba(15, 23, 42, 0.16)',
            overflow: 'hidden'
          }
        }
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          borderBottom: '1px solid #F1F5F9',
          pb: 2,
          px: { xs: 1.75, sm: 2.5 }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
          <Avatar
            sx={{
              bgcolor: mode === 'add' ? '#ECFDF5' : '#EFF6FF',
              color: mode === 'add' ? '#059669' : '#1D4ED8',
              width: { xs: 38, sm: 44 },
              height: { xs: 38, sm: 44 },
              flexShrink: 0,
              boxShadow: '0 2px 6px rgba(0,0,0,0.06)'
            }}
          >
            {mode === 'add' ? <CheckCircleRoundedIcon /> : <EditIcon />}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A', fontSize: { xs: '1rem', sm: '1.1rem' } }}>
              {mode === 'add' ? 'Quick Complete Piece' : 'Edit Piece Details'}
            </Typography>
            <Typography variant="body2" noWrap sx={{ color: '#64748B', fontWeight: 600 }}>
              {slab?.name}
            </Typography>
          </Box>
        </Box>
        <IconButton aria-label="Close" size="small" onClick={onClose} disabled={isSubmitting} sx={{ color: '#94A3B8', minWidth: 40, minHeight: 40, flexShrink: 0 }}>
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: { xs: 2, sm: 2.5 }, px: { xs: 1.75, sm: 2.5 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {isFetchingDetails ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress size={32} />
          </Box>
        ) : (
          <>
            {/* 1. PIECE SELECTOR */}
            <FormControl fullWidth size="small">
              <InputLabel id="quick-piece-select-label">Select Piece</InputLabel>
              <Select
                labelId="quick-piece-select-label"
                label="Select Piece"
                value={selectedPieceId}
                onChange={(e) => handlePieceSelect(e.target.value)}
                sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}
                MenuProps={dropdownMenuProps}
              >
                <MenuItem value="">
                  <em>-- Select Piece --</em>
                </MenuItem>
                {availablePieces.map((p: any) => {
                  const pId = getPieceId(p);
                  const logs = p.logs && Array.isArray(p.logs) ? p.logs : [];
                  const doneStages = logs
                    .filter((l: any) => !l.status || ['completed', 'approved', 'done'].includes(String(l.status).toLowerCase()))
                    .map((l: any) => l.stage?.split(' - ')[0])
                    .filter(Boolean);

                  const isPieceStatusDone = ['completed', 'approved', 'done'].includes(String(p.status || '').toLowerCase());
                  if (isPieceStatusDone) {
                    const stgName = (p.stage || 'Production').split(' - ')[0];
                    if (!doneStages.includes(stgName)) {
                      doneStages.push(stgName);
                    }
                  }

                  const isDone = doneStages.length > 0 || isPieceStatusDone;

                  return (
                    <MenuItem key={pId} value={pId}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', width: '100%', gap: 1 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.86rem' }}>
                          Piece #{p.pieceNumber} {p.productName ? `(${p.productName})` : ''}
                        </Typography>
                        {isDone ? (
                          <Chip
                            label={`Done: ${Array.from(new Set(doneStages)).join(', ')}`}
                            size="small"
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, bgcolor: '#DCFCE7', color: '#166534' }}
                          />
                        ) : (
                          <Chip
                            label="Not Started"
                            size="small"
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600, bgcolor: '#F1F5F9', color: '#64748B' }}
                          />
                        )}
                      </Box>
                    </MenuItem>
                  );
                })}
                <MenuItem value="new" sx={{ fontWeight: 700, color: '#059669', bgcolor: '#F0FDF4' }}>
                  + Add New Piece (Piece #{(slab?.pieces?.length || 0) + 1})
                </MenuItem>
              </Select>
            </FormControl>

            {/* 2. PIECE & SLAB SPECIFICATION (DIRECT EDIT & MANUAL APPROVAL) */}
            {!isPolishing && selectedPieceId && (
              <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Piece Specification & Dimensions
                  </Typography>
                  {parseFloat(length) > 0 && parseFloat(width) > 0 && (() => {
                    const calcArea = unit === 'feet'
                      ? parseFloat(length) * parseFloat(width)
                      : unit === 'mm'
                      ? (parseFloat(length) * parseFloat(width)) / 92903.04
                      : (parseFloat(length) * parseFloat(width)) / 144;
                    const parseAreaSqFt = (str?: string): number => {
                      if (!str) return 0;
                      const expM = String(str).match(/([\d.]+)\s*Sq\.?Ft/i);
                      if (expM && expM[1]) return parseFloat(expM[1]) || 0;
                      const p = parseDims(str);
                      const pl = parseFloat(p.l) || 0;
                      const pw = parseFloat(p.w) || 0;
                      if (pl <= 0 || pw <= 0) return 0;
                      return p.u === 'feet' ? (pl * pw) : (p.u === 'mm' ? (pl * pw) / 92903.04 : (pl * pw) / 144);
                    };
                    const slabAreaLimit = parseAreaSqFt(slab?.size);
                    const otherArea = (slab?.pieces || [])
                      .filter((p: any) => getPieceId(p) !== selectedPieceId && !String(p.productName || '').includes('(Full Slab)'))
                      .reduce((acc: number, p: any) => acc + parseAreaSqFt(p.size), 0);
                    const isOverLimit = slabAreaLimit > 0 && (otherArea + calcArea) > (slabAreaLimit + 0.02);

                    return (
                      <Chip
                        size="small"
                        label={`Calculated Area: ${calcArea.toFixed(2)} Sq.Ft${slabAreaLimit > 0 ? ` / Max ${(Math.max(0, slabAreaLimit - otherArea)).toFixed(2)} Sq.Ft` : ''}`}
                        sx={{
                          bgcolor: isOverLimit ? '#FEF2F2' : '#FFF4E5',
                          color: isOverLimit ? '#DC2626' : '#B38B36',
                          border: isOverLimit ? '1px solid #FCA5A5' : 'none',
                          fontWeight: 800,
                          fontSize: '0.72rem',
                          maxWidth: '100%',
                          height: 'auto',
                          '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 }
                        }}
                      />
                    );
                  })()}
                </Box>

                <TextField
                  fullWidth
                  size="small"
                  label="Product / Piece Name"
                  placeholder="e.g. HYD Wall 2.1"
                  value={pieceName}
                  onChange={(e) => setPieceName(e.target.value)}
                  sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                />

                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 6, sm: 3 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Unit</InputLabel>
                      <Select
                        label="Unit"
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                      >
                        <MenuItem value="inch">Inches</MenuItem>
                        <MenuItem value="feet">Feet</MenuItem>
                        <MenuItem value="mm">MM</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 6, sm: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Length (L)"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                    />
                  </Grid>

                  <Grid size={{ xs: 6, sm: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Width (W)"
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                    />
                  </Grid>

                  <Grid size={{ xs: 6, sm: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Thickness (MM)"
                      value={thickness}
                      onChange={(e) => setThickness(e.target.value)}
                      sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Piece Status</InputLabel>
                      <Select
                        label="Piece Status"
                        value={pieceStatus}
                        onChange={(e) => setPieceStatus(e.target.value)}
                        sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                      >
                        <MenuItem value="completed">Completed</MenuItem>
                        <MenuItem value="pending">Not Started</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Slab Name (Optional Edit)"
                      value={slabName}
                      onChange={(e) => setSlabName(e.target.value)}
                      sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* 2. STAGE SELECTION - PRODUCTION & POLISHING WITH SEQUENTIAL LOCK */}
            <FormControl fullWidth size="small">
              <InputLabel id="quick-stage-select-label">Manufacturing Stage</InputLabel>
              <Select
                labelId="quick-stage-select-label"
                label="Manufacturing Stage"
                value={selectedStage}
                onChange={(e) => {
                  const newStg = e.target.value;
                  setSelectedStage(newStg);
                  if (currentPiece) {
                    populateFieldsForPieceAndStage(currentPiece, newStg);
                  }
                }}
                renderValue={(val: string) => formatStageDisplayLabel(val)}
                sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}
                MenuProps={dropdownMenuProps}
              >
                {availableStages.map((stg: string) => {
                  const isProdDone = currentPiece ? checkStageDone(currentPiece, 'Production') : false;
                  const isBridgeDone = currentPiece
                    ? (!availableStages.includes('Bridge Cutting') || checkStageDone(currentPiece, 'Bridge Cutting'))
                    : false;
                  const canSelect = stg === 'Production'
                    ? true
                    : stg === 'Bridge Cutting'
                    ? isProdDone
                    : (isProdDone && isBridgeDone);
                  const displayLabel = formatStageDisplayLabel(stg);
                  return (
                    <MenuItem key={stg} value={stg} disabled={!canSelect}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', width: '100%', gap: 1 }}>
                        <Typography sx={{ fontWeight: canSelect ? 700 : 500, fontSize: '0.88rem' }}>
                          {displayLabel}
                        </Typography>
                        {!canSelect && (
                          <Typography variant="caption" sx={{ color: '#DC2626', fontWeight: 700, fontSize: '0.7rem' }}>
                            (Complete Production first)
                          </Typography>
                        )}
                      </Box>
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>

            {/* 3. MACHINE & DRIVER */}
            {!isPolishing && (
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: 0.5, mb: 1, display: 'block' }}>
                  Machine & Operator / Driver
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel id="quick-machine-label">Machine (Optional)</InputLabel>
                      <Select
                        labelId="quick-machine-label"
                        label="Machine (Optional)"
                        value={machineId}
                        onChange={(e) => setMachineId(e.target.value)}
                        disabled={isMachinesLoading}
                        MenuProps={dropdownMenuProps}
                        sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}
                      >
                        <MenuItem value="">
                          <em>— No Machine / Manual Work —</em>
                        </MenuItem>
                        {machines.map((m: any) => (
                          <MenuItem key={m.id || m._id} value={m.id || m._id}>
                            {m.name} {m.model ? `(${m.model})` : ''}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Driver / Operator Name"
                      placeholder="Enter driver or operator name"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      slotProps={{
                        input: {
                          startAdornment: <PersonIcon sx={{ fontSize: 18, color: '#64748B', mr: 1 }} />
                        }
                      }}
                      sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}
                    />
                  </Grid>

                  {/* Machine In Date & Time (Start) */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="datetime-local"
                      label="Machine In / Start Date & Time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      slotProps={{
                        inputLabel: { shrink: true }
                      }}
                      sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}
                    />
                  </Grid>

                  {/* Machine Out Date & Time (End) */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="datetime-local"
                      label="Approval / Out Time (Current)"
                      disabled
                      value={formatForDateTimeLocal()}
                      slotProps={{
                        inputLabel: { shrink: true }
                      }}
                      sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* 4. PHOTO WITH BOTH CAMERA & GALLERY OPTIONS */}
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: 0.5, mb: 1, display: 'block' }}>
                Approval Photo (Piece Proof)
              </Typography>

              {/* Hidden file inputs */}
              {/* Direct Camera Input */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={handlePhotoUpload}
              />
              {/* Regular File Picker / Gallery Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handlePhotoUpload}
              />

              {photoUrl ? (
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: 180,
                    borderRadius: 3,
                    overflow: 'hidden',
                    border: '1.5px solid #CBD5E1',
                    bgcolor: '#F8FAFC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <img
                    src={photoUrl}
                    alt="Piece Proof"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => setPhotoUrl('')}
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      bgcolor: 'rgba(0,0,0,0.65)',
                      color: '#FFFFFF',
                      '&:hover': { bgcolor: '#DC2626' }
                    }}
                  >
                    <DeleteOutlineRoundedIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </Box>
              ) : (
                <Grid container spacing={1.5}>
                  {/* Option A: Open Camera */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      disabled={isUploading || isCameraCapturing}
                      onClick={() => startCamera(cameraFacing)}
                      startIcon={isUploading || isCameraCapturing ? <CircularProgress size={18} /> : <PhotoCameraIcon />}
                      sx={{
                        height: '100%',
                        py: 1.75,
                        borderRadius: 2.5,
                        textTransform: 'none',
                        fontWeight: 700,
                        fontSize: '0.86rem',
                        color: '#0284C7',
                        borderColor: '#BAE6FD',
                        bgcolor: '#F0F9FF',
                        '&:hover': { bgcolor: '#E0F2FE', borderColor: '#0284C7' }
                      }}
                    >
                      📷 Take Photo (Camera)
                    </Button>
                  </Grid>

                  {/* Option B: Upload from Gallery/Files */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      startIcon={isUploading ? <CircularProgress size={18} /> : <CloudUploadIcon />}
                      sx={{
                        height: '100%',
                        py: 1.75,
                        borderRadius: 2.5,
                        textTransform: 'none',
                        fontWeight: 700,
                        fontSize: '0.86rem',
                        color: '#475569',
                        borderColor: '#E2E8F0',
                        bgcolor: '#F8FAFC',
                        '&:hover': { bgcolor: '#F1F5F9', borderColor: '#CBD5E1' }
                      }}
                    >
                      📁 Choose from Files / Gallery
                    </Button>
                  </Grid>
                </Grid>
              )}
            </Box>

            {/* 5. REMARKS */}
            <TextField
              fullWidth
              size="small"
              label="Remarks / Notes (Optional)"
              placeholder="e.g. Dimensions checked, edge finished..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              multiline
              rows={2}
              sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}
            />
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, borderTop: '1px solid #F1F5F9', flexDirection: { xs: 'column-reverse', sm: 'row' }, flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={onClose} color="inherit" disabled={isSubmitting} sx={{ fontWeight: 700, width: { xs: '100%', sm: 'auto' } }}>
          Cancel
        </Button>
        {(() => {
          const lVal = parseFloat(length) || 0;
          const wVal = parseFloat(width) || 0;
          const calcArea = unit === 'feet' ? lVal * wVal : unit === 'mm' ? (lVal * wVal) / 92903.04 : (lVal * wVal) / 144;
          const parseAreaSqFt = (str?: string): number => {
            if (!str) return 0;
            const expM = String(str).match(/([\d.]+)\s*Sq\.?Ft/i);
            if (expM && expM[1]) return parseFloat(expM[1]) || 0;
            const p = parseDims(str);
            const pl = parseFloat(p.l) || 0;
            const pw = parseFloat(p.w) || 0;
            if (pl <= 0 || pw <= 0) return 0;
            return p.u === 'feet' ? (pl * pw) : (p.u === 'mm' ? (pl * pw) / 92903.04 : (pl * pw) / 144);
          };
          const slabAreaLimit = parseAreaSqFt(slab?.size);
          const otherArea = (slab?.pieces || [])
            .filter((p: any) => getPieceId(p) !== selectedPieceId && !String(p.productName || '').includes('(Full Slab)'))
            .reduce((acc: number, p: any) => acc + parseAreaSqFt(p.size), 0);
          const isOverLimit = !isPolishing && slabAreaLimit > 0 && lVal > 0 && wVal > 0 && (otherArea + calcArea) > (slabAreaLimit + 0.02);

          return (
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={isSubmitting || isFetchingDetails || !selectedPieceId || isOverLimit}
              startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : <CheckCircleRoundedIcon />}
              sx={{
                bgcolor: pieceStatus === 'pending' ? '#475569' : mode === 'add' ? '#059669' : '#1E293B',
                color: '#FFFFFF',
                fontWeight: 800,
                textTransform: 'none',
                borderRadius: 2.5,
                px: { xs: 2, sm: 3 },
                py: 1,
                width: { xs: '100%', sm: 'auto' },
                boxShadow: '0 4px 12px rgba(5, 150, 105, 0.2)',
                '&:hover': {
                  bgcolor: pieceStatus === 'pending' ? '#334155' : mode === 'add' ? '#047857' : '#0F172A'
                }
              }}
            >
              {isSubmitting
                ? 'Saving...'
                : pieceStatus === 'pending'
                ? 'Save as Not Started'
                : mode === 'add'
                ? (isPolishing ? 'Mark Polishing as Completed' : selectedStage ? `Mark ${selectedStage === 'Polishing - Honed' ? 'Polishing' : selectedStage} as Completed` : 'Save & Mark as Completed')
                : 'Update Piece Details'}
            </Button>
          );
        })()}
      </DialogActions>
    </Dialog>

    {/* Live Webcam Modal */}
    <Dialog
      open={isCameraOpen}
      onClose={stopCamera}
      maxWidth="xs"
      fullWidth
      fullScreen={isMobile}
      slotProps={{
        paper: {
          sx: {
            borderRadius: { xs: 0, sm: 3.5 },
            overflow: 'hidden',
            bgcolor: '#0F172A',
            color: '#FFFFFF',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
          }
        }
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1.75,
          px: { xs: 1.75, sm: 2.5 },
          borderBottom: '1px solid #1E293B'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PhotoCameraIcon sx={{ color: '#10B981', fontSize: 22 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: '1rem' }}>
            Live Camera
          </Typography>
        </Box>
        <IconButton aria-label="Close Camera" size="small" onClick={stopCamera} sx={{ color: '#94A3B8', minWidth: 40, minHeight: 40, '&:hover': { color: '#FFFFFF' } }}>
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: '#0B1120' }}>
        <Box
          sx={{
            width: '100%',
            aspectRatio: '4/3',
            maxHeight: { xs: '58dvh', sm: '60dvh' },
            bgcolor: '#000000',
            borderRadius: 2.5,
            overflow: 'hidden',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1.5px solid #334155'
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          py: 2,
          px: { xs: 1.5, sm: 2.5 },
          borderTop: '1px solid #1E293B',
          bgcolor: '#0F172A',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          justifyContent: 'space-between'
        }}
      >
        <Button
          size="small"
          onClick={() => startCamera(cameraFacing === 'environment' ? 'user' : 'environment')}
          startIcon={<CameraswitchIcon sx={{ fontSize: 18 }} />}
          sx={{
            color: '#94A3B8',
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '0.8rem',
            '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' }
          }}
        >
          Flip Camera
        </Button>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            onClick={stopCamera}
            sx={{ color: '#94A3B8', textTransform: 'none', fontWeight: 600, '&:hover': { color: '#FFFFFF' } }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={isCameraCapturing}
            onClick={captureCameraPhoto}
            startIcon={isCameraCapturing ? <CircularProgress size={16} color="inherit" /> : <PhotoCameraIcon />}
            sx={{
              bgcolor: '#059669',
              color: '#FFFFFF',
              fontWeight: 800,
              textTransform: 'none',
              borderRadius: 2,
              px: 2.5,
              '&:hover': { bgcolor: '#047857' }
            }}
          >
            {isCameraCapturing ? 'Saving...' : 'Snap Photo'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
    </>
  );
};

export default QuickPieceActionDialog;
