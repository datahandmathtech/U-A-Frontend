import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  Box, Typography, Button, Paper, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, IconButton, TextField, 
  Switch, FormControlLabel, Breadcrumbs, Link, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  ToggleButton, ToggleButtonGroup, Tooltip, FormControl, InputLabel, Select, MenuItem, Grid, LinearProgress, InputAdornment, Avatar, Divider,
  Tabs, Tab, CircularProgress, Card, Stack
} from '@mui/material';
import { useResponsive } from '../utils/responsive';
import { getPolishingLabelForSlabs } from '../utils/stageLabels';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import StraightenRoundedIcon from '@mui/icons-material/StraightenRounded';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import SearchIcon from '@mui/icons-material/Search';
import CircleIcon from '@mui/icons-material/Circle';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import PrecisionManufacturingRoundedIcon from '@mui/icons-material/PrecisionManufacturingRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PackingWorkspace from '../components/Production/PackingWorkspace';
import DispatchWorkspace from '../components/Production/DispatchWorkspace';
import { 
  useGetProjectByIdQuery, 
  useGetSlabsQuery,
  useGetProjectProductionLogsQuery,
  useGetMachineLogsQuery,
  useAddPiecesMutation,
  useUpdatePieceMutation,
  useDeletePieceMutation,
  useGetProjectMaterialsQuery,
  useDeleteProductionLogMutation,
  useGetMachinesQuery,
  useUploadFilesMutation,
  useQuickCompletePieceMutation
} from '../store/apiSlice';

const StageDetails = () => {
  const { id: projectId, slabId, stageName } = useParams();
  const navigate = useNavigate();
  const currentUser = useSelector((state: any) => state.auth?.user);
  const { isMobile, isCompact } = useResponsive();
  
  const { data: project } = useGetProjectByIdQuery(projectId as string, { skip: !projectId });
  const { data: slabs, refetch: refetchSlabs } = useGetSlabsQuery(projectId as string, { skip: !projectId });
  const { data: productionLogs, refetch: refetchProductionLogs } = useGetProjectProductionLogsQuery(projectId as string, { skip: !projectId });
  const { data: machineLogs, refetch: refetchMachineLogs } = useGetMachineLogsQuery();
  const { data: projectMaterials } = useGetProjectMaterialsQuery(projectId as string, { skip: !projectId });
  const { data: machines = [] } = useGetMachinesQuery();

  const [addPieces] = useAddPiecesMutation();
  const [updatePiece] = useUpdatePieceMutation();
  const [deletePiece] = useDeletePieceMutation();
  const [deleteProductionLog] = useDeleteProductionLogMutation();
  const [uploadFiles, { isLoading: isUploadingPhoto }] = useUploadFilesMutation();
  const [quickCompletePiece, { isLoading: isQuickCompleting }] = useQuickCompletePieceMutation();
  const [selectedDimUnit, setSelectedDimUnit] = useState<string>('');

  const slab = slabs?.find((s: any) => s.id === slabId);
  const rawStageLower = (stageName || '').toLowerCase().trim();
  const stageFormatted = rawStageLower === 'bridge_cutting' || rawStageLower === 'bridge-cutting' || rawStageLower === 'bridge cutting'
    ? 'Bridge Cutting'
    : (stageName ? stageName.charAt(0).toUpperCase() + stageName.slice(1) : '');
  const stageDisplayLabel = stageFormatted === 'Polishing'
    ? getPolishingLabelForSlabs(slab ? [slab] : slabs)
    : stageFormatted;
  
  const slabNameLower = (slab?.name || '').trim().toLowerCase();
  let matchedProduct = project?.quotations?.[0]?.products?.find((p: any) => {
    const pCat = (p.category || '').trim().toLowerCase();
    const pName = (p.productName || p.name || '').trim().toLowerCase();
    return pCat === slabNameLower || pName === slabNameLower || (pCat && slabNameLower.startsWith(pCat));
  });
  if (!matchedProduct && projectId) {
    try {
      const savedProductsStr = localStorage.getItem(`quoteProducts_${projectId}`);
      if (savedProductsStr) {
        const localProducts = JSON.parse(savedProductsStr);
        matchedProduct = localProducts.find((p: any) => {
          const pCat = (p.category || '').trim().toLowerCase();
          const pName = (p.productName || p.name || '').trim().toLowerCase();
          return pCat === slabNameLower || pName === slabNameLower || (pCat && slabNameLower.startsWith(pCat));
        });
      }
    } catch (e) {}
  }
  
  const rawSizeStr = slab?.size || '';
  const rawBeforePipe = (rawSizeStr.split('|')[0].split('(')[0] || '').toLowerCase().replace(/\s*x\s*\d+\s*mm/gi, '');
  let explicitDimFromSize = '';
  if (rawBeforePipe.includes('inch') || rawBeforePipe.includes('"')) {
    explicitDimFromSize = 'inch';
  } else if (rawBeforePipe.includes('sq. ft') || rawBeforePipe.includes('sq ft') || rawBeforePipe.includes('sq_ft') || rawBeforePipe.includes('sq.ft') || rawBeforePipe.includes('sqft') || rawBeforePipe.includes('feet') || /\bft\b/.test(rawBeforePipe) || rawBeforePipe.includes("'")) {
    explicitDimFromSize = 'feet';
  } else if (/\bmm\b/.test(rawBeforePipe)) {
    explicitDimFromSize = 'mm';
  }

  const matchedUnitLower = (matchedProduct?.unit || '').toLowerCase().trim();
  const isMatchedPieces = matchedUnitLower.startsWith('piece') || matchedUnitLower === 'pcs';
  const rawUnit = isMatchedPieces
    ? (matchedProduct?.unit || 'pieces').trim()
    : (explicitDimFromSize || (matchedProduct?.unit || '').trim() || 'inch');
  
  const unitDisplayName = rawUnit.toLowerCase() === 'inch' || rawUnit.toLowerCase() === 'inches' ? 'Inches' 
    : rawUnit.toLowerCase() === 'feet' || rawUnit.toLowerCase() === 'ft' ? 'Feet' 
    : rawUnit.toLowerCase().replace(/[\s_.]+/g, '') === 'sqft' ? 'Sq.Ft' 
    : rawUnit.toLowerCase() === 'mm' ? 'MM' 
    : (rawUnit.charAt(0).toUpperCase() + rawUnit.slice(1));

  // Determine dimension unit for pieces
  const rawLMatch = rawSizeStr.match(/(\d+(?:\.\d+)?)\s*L/i);
  const rawWMatch = rawSizeStr.match(/(\d+(?:\.\d+)?)\s*W/i);
  const rawL = rawLMatch ? parseFloat(rawLMatch[1]) : 0;
  const rawW = rawWMatch ? parseFloat(rawWMatch[1]) : 0;

  let detectedDimUnit = explicitDimFromSize;
  if (!detectedDimUnit) {
    detectedDimUnit = (matchedProduct?.dimensionUnit || '').toLowerCase().trim();
    if (detectedDimUnit === 'sq_ft' || detectedDimUnit === 'sqft' || detectedDimUnit === 'sq. ft') detectedDimUnit = 'feet';
    if (!detectedDimUnit) {
      if (rawUnit.toLowerCase().replace(/[\s_.]+/g, '') === 'sqft' || rawUnit.toLowerCase() === 'feet' || rawUnit.toLowerCase() === 'ft') {
        detectedDimUnit = 'feet';
      } else if (rawUnit.toLowerCase() === 'mm') {
        detectedDimUnit = 'mm';
      } else {
        detectedDimUnit = 'inch';
      }
    }
  }

  const effectiveDimUnit = (selectedDimUnit || detectedDimUnit || 'inch').toLowerCase();
  const isPiecesUnit = rawUnit.toLowerCase().startsWith('piece') || rawUnit.toLowerCase() === 'pcs';

  const dimensionUnitName = effectiveDimUnit === 'inch' || effectiveDimUnit === 'inches' ? 'Inches' 
    : effectiveDimUnit === 'feet' || effectiveDimUnit === 'ft' ? 'Feet' 
    : effectiveDimUnit === 'sq_ft' || effectiveDimUnit === 'sqft' ? 'Sq.Ft' 
    : effectiveDimUnit === 'mm' ? 'MM' 
    : (effectiveDimUnit.charAt(0).toUpperCase() + effectiveDimUnit.slice(1));

  const combinedUnitDisplay = isPiecesUnit 
    ? `Pieces -> ${dimensionUnitName}` 
    : unitDisplayName;

  const calculateAreaFromSize = (sizeStr: string, unitStr: string, productContext?: any) => {
    if (!sizeStr) return 0;
    
    // Override unit if explicit in size string BEFORE thickness/area (e.g. "100L x 200W Inch | 20MM")
    let overrideUnit = unitStr;
    const sLower = sizeStr.toLowerCase();
    const sBeforePipe = (sLower.split('|')[0].split('(')[0] || '').replace(/\s*x\s*\d+\s*mm/gi, '');
    if (sBeforePipe.includes('(inch)') || sBeforePipe.includes('(inches)') || sBeforePipe.includes('inch') || sBeforePipe.includes('"')) {
      overrideUnit = 'inch';
    } else if (sBeforePipe.includes('(sq.ft)') || sBeforePipe.includes('(sq_ft)') || sBeforePipe.includes('sq.ft') || sBeforePipe.includes('sq. ft') || sBeforePipe.includes('sq ft') || sBeforePipe.includes('sq_ft') || sBeforePipe.includes('sqft') || sBeforePipe.includes('(ft)') || sBeforePipe.includes('(feet)') || sBeforePipe.includes('feet') || /\bft\b/.test(sBeforePipe) || sBeforePipe.includes("'")) {
      overrideUnit = 'feet';
    } else if (sBeforePipe.includes('(mm)') || /\bmm\b/.test(sBeforePipe)) {
      overrideUnit = 'mm';
    }
    
    // Explicit Area override?
    const explicitSqFtMatch = sizeStr.match(/([\d\.]+)\s*Sq\.?Ft/i);
    if (explicitSqFtMatch) return Number(parseFloat(explicitSqFtMatch[1]).toFixed(2));

    const lMatch = sizeStr.match(/([\d\.]+)\s*L/i);
    const wMatch = sizeStr.match(/([\d\.]+)\s*W/i);
    
    let l = 0, w = 0;
    if (lMatch && wMatch) {
      l = parseFloat(lMatch[1]);
      w = parseFloat(wMatch[1]);
    } else if (productContext) {
      l = productContext.length || 0;
      w = productContext.width || 0;
    } else {
      return 0;
    }

    const u = (overrideUnit || '').toLowerCase().trim();
    const uCompact = u.replace(/[\s_.]+/g, '');
    let sqft = 0;
    if (u === 'pieces' || u === 'piece' || u === 'pcs') {
      const activeDimUnit = (productContext?.dimensionUnit || effectiveDimUnit || 'inch').toLowerCase();
      const activeCompact = activeDimUnit.replace(/[\s_.]+/g, '');
      if (activeDimUnit === 'inch' || activeDimUnit === 'inches') sqft = ((l * w) / 144);
      else if (activeDimUnit === 'mm') sqft = ((l * w) / 92903.04);
      else if (activeCompact === 'sqft' || activeDimUnit === 'feet' || activeDimUnit === 'ft') sqft = l * w;
      else sqft = (l * w) / 144;
    } else if (u === 'mm') {
      sqft = ((l * w) / 92903.04);
    } else if (u === 'feet' || u === 'ft' || uCompact === 'sqft') {
      sqft = (l * w);
    } else {
      sqft = u.includes('inch') ? ((l * w) / 144) : ((l * w) / 144);
    }
    return Number(sqft.toFixed(2));
  };

  // Filter production logs for this project & slab that represent Machine Work or vendor job work
  const logs = productionLogs?.filter((log: any) => 
    (log.stage === 'Production Work' || log.stage === 'Production') && 
    (log.productName === slab?.name || log.slabId === slab?.id) && 
    log.approvalStatus === 'approved'
  ) || [];

  const [cutPiecesOption, setCutPiecesOption] = useState<'yes' | 'no' | null>(null);
  const [piecesData, setPiecesData] = useState<any[]>([]);
  const [hiddenDefaultPieceIds, setHiddenDefaultPieceIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setHiddenDefaultPieceIds([]);
  }, [slabId]);

  const slabAreaLimit = slab?.size
    ? calculateAreaFromSize(slab.size, rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit })
    : 0;

  const isDefaultFullSlabPiece = (p: any, allSlabPieces: any[]) => {
    if (!p) return false;
    const isPending = !p.status || p.status === 'pending' || p.status === 'not_started' || p.status === 'Not Started';
    if (!isPending || (p.logs && p.logs.length > 0)) return false;
    if (String(p.productName || '').includes('(Full Slab)')) return true;
    if (allSlabPieces.length === 1) {
      const pArea = p.size ? calculateAreaFromSize(p.size, (p as any).unit || rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit }) : 0;
      const isDefaultName = slab?.name ? String(p.productName || '').trim() === `${slab.name}.1` : false;
      const matchesSlabArea = slabAreaLimit > 0 && Math.abs(pArea - slabAreaLimit) <= 0.15;
      return isDefaultName || matchesSlabArea;
    }
    return false;
  };

  const rawSlabPieces = slab?.pieces || [];
  const visibleSlabPieces = rawSlabPieces.filter((p: any) => !hiddenDefaultPieceIds.includes(p.id));
  const nonDefaultExistingPieces = visibleSlabPieces.filter((p: any) => !isDefaultFullSlabPiece(p, visibleSlabPieces));
  const existingCustomPiecesArea = Math.round(
    nonDefaultExistingPieces.reduce((sum: number, p: any) => {
      if (p.size) return sum + calculateAreaFromSize(p.size, (p as any).unit || rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
      if (p.length && p.width) return sum + calculateAreaFromSize(`${p.length}L x ${p.width}W`, (p as any).unit || rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
      return sum;
    }, 0) * 100
  ) / 100;

  const matrixNewArea = Math.round(
    piecesData.reduce((sum: number, p: any) => {
      return sum + calculateAreaFromSize(`${p.l || 0}L x ${p.w || 0}W`, p.unit || effectiveDimUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
    }, 0) * 100
  ) / 100;
  const totalMatrixPlannedArea = Math.round((existingCustomPiecesArea + matrixNewArea) * 100) / 100;
  const remainingMatrixLimit = Math.max(0, Math.round((slabAreaLimit - existingCustomPiecesArea) * 100) / 100);
  const isMatrixOverLimit = slabAreaLimit > 0 && totalMatrixPlannedArea > (slabAreaLimit + 0.05);

  const renderPhoto = (url?: string, label?: string) => {
    if (!url) return <span style={{ color: '#ccc', fontSize: '0.75rem', marginRight: 4 }}>-</span>;
    return (
      <Tooltip title={label || "View Photo"}>
        <img 
          src={url} 
          alt={label} 
          onClick={() => setPreviewPhotoUrl(url)}
          style={{ width: 36, height: 36, borderRadius: 4, cursor: 'pointer', objectFit: 'cover', border: '1px solid #ddd', marginRight: 4 }} 
        />
      </Tooltip>
    );
  };

  const render3Photos = (machine?: string, unit?: string, software?: string) => (
    <Box sx={{ display: 'flex', gap: 0.5 }}>
      {renderPhoto(machine, 'Machine')}
      {renderPhoto(unit, 'Unit')}
      {renderPhoto(software, 'Software')}
    </Box>
  );

  const handleRemovePiece = (index: number) => {
    const newData = piecesData.filter((_, i) => i !== index);
    setPiecesData(newData);
  };

  const handlePieceChange = (index: number, field: string, value: number | string) => {
    setPiecesData(prev => {
      const newData = [...prev];
      newData[index] = { ...newData[index], [field]: value };
      return newData;
    });
  };

  const handleSavePieces = async () => {
    if (!slab || piecesData.length === 0) return;

    const hasInvalidDims = piecesData.some((p: any) => !(Number(p.l) > 0 && Number(p.w) > 0));
    if (hasInvalidDims) {
      alert('Please enter valid Length (L) and Width (W) greater than 0 for all pieces.');
      return;
    }

    if (slabAreaLimit > 0 && totalMatrixPlannedArea > (slabAreaLimit + 0.05)) {
      alert(
        `Total pieces area (${totalMatrixPlannedArea.toFixed(2)} Sq.Ft) exceeds Main Stone Limit (${slabAreaLimit.toFixed(2)} Sq.Ft)!\n` +
        `Remaining available area is ${remainingMatrixLimit.toFixed(2)} Sq.Ft. Please adjust piece dimensions.`
      );
      return;
    }

    setIsSaving(true);
    try {
      const formattedPieces = piecesData.map(p => {
        const base = p.baseName !== undefined ? p.baseName : (p.name ? p.name.substring(0, p.name.lastIndexOf('.')) || p.name : slab.name);
        const finalName = p.pieceNumber ? `${base}.${p.pieceNumber}` : (p.name || base);
        
        const pieceUnit = String(p.unit || effectiveDimUnit || 'inch').toLowerCase();
        const isFt = pieceUnit === 'feet' || pieceUnit === 'sq_ft' || pieceUnit === 'sqft' || pieceUnit === 'sq.ft' || pieceUnit === 'ft';
        const isMM = pieceUnit === 'mm';
        const uLabel = isFt ? 'Feet' : isMM ? 'MM' : 'Inch';
        const lNum = Number(p.l) || 0;
        const wNum = Number(p.w) || 0;
        const areaSqFt = isFt ? (lNum * wNum) : isMM ? ((lNum * wNum) / 92903.04) : ((lNum * wNum) / 144);
        const areaSuffix = (lNum > 0 && wNum > 0) ? ` (${areaSqFt.toFixed(2)} Sq.Ft)` : '';

        return {
          name: finalName,
          pieceNumber: (p.pieceNumber && !isNaN(Number(p.pieceNumber))) ? Number(p.pieceNumber) : undefined,
          size: p.t ? `${p.l}L x ${p.w}W ${uLabel} | ${p.t}MM${areaSuffix}` : `${p.l}L x ${p.w}W ${uLabel}${areaSuffix}`,
          length: p.l,
          width: p.w,
          thickness: p.t,
          unit: isFt ? 'sq_ft' : pieceUnit
        };
      });
      await addPieces({ 
        slabId: slab.id, 
        data: { 
          count: piecesData.length, 
          piecesArray: formattedPieces,
          replaceExisting: cutPiecesOption === 'yes',
          replaceDefaultOnly: cutPiecesOption === 'yes'
        } 
      }).unwrap();

      setHiddenDefaultPieceIds([]);
      await refetchSlabs();
      setPiecesData([]);
      setCutPiecesOption(null);
    } catch (error: any) {
      console.error(error);
      alert(error?.data?.message || error?.message || 'Failed to save pieces');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProcessSingleFullSlab = async () => {
    if (!slab?.id) return;
    setIsSaving(true);
    try {
      const existingPieces = visibleSlabPieces;
      let maxNum = 0;
      if (existingPieces.length > 0) {
        maxNum = Math.max(...existingPieces.map((p: any) => p.pieceNumber || 0));
      }
      
      let parsedL = 0;
      let parsedW = 0;
      if (slab.size) {
        const lMatch = slab.size.match(/(\d+(?:\.\d+)?)\s*L/i);
        const wMatch = slab.size.match(/(\d+(?:\.\d+)?)\s*W/i);
        if (lMatch) parsedL = parseFloat(lMatch[1]);
        if (wMatch) parsedW = parseFloat(wMatch[1]);
      }

      const nextNum = existingPieces.length === 0 ? 1 : (maxNum + 1);
      const pieceUnit = effectiveDimUnit === 'feet' || effectiveDimUnit === 'sq_ft' ? 'sq_ft' : (effectiveDimUnit === 'mm' ? 'mm' : 'inch');
      const formattedPieces = [{
        name: existingPieces.length === 0 ? `${slab.name}.1` : `${slab.name}.${nextNum} (Full Slab)`,
        pieceNumber: nextNum,
        size: slab.size || 'Full Slab',
        length: parsedL,
        width: parsedW,
        unit: pieceUnit
      }];
      
      await addPieces({ 
        slabId: slab.id, 
        data: { 
          count: 1, 
          piecesArray: formattedPieces
        } 
      }).unwrap();

      setHiddenDefaultPieceIds([]);
      await refetchSlabs();
    } catch (error) {
      console.error(error);
      alert('Failed to restore default slab piece');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDateTimeLocal = (date = new Date()) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const y = date.getFullYear();
    const m = pad(date.getMonth() + 1);
    const d = pad(date.getDate());
    const h = pad(date.getHours());
    const min = pad(date.getMinutes());
    return `${y}-${m}-${d}T${h}:${min}`;
  };

  const [editingPiece, setEditingPiece] = useState<any>(null);
  const [viewPiece, setViewPiece] = useState<any>(null);
  const [quickMachinePiece, setQuickMachinePiece] = useState<any>(null);
  const [quickSelectedMachineId, setQuickSelectedMachineId] = useState<string>('');
  const [quickStartTime, setQuickStartTime] = useState<string>(formatDateTimeLocal());

  const [editPieceDims, setEditPieceDims] = useState({
    length: '',
    width: '',
    thickness: '',
    unit: 'inch',
    status: 'pending',
    machineId: '',
    startTime: formatDateTimeLocal(),
    endTime: formatDateTimeLocal(),
    photoUrl: '',
    remarks: ''
  });

  // Live Camera State for Piece Photo Capture
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [isCameraCapturing, setIsCameraCapturing] = useState(false);
  const cameraVideoRef = React.useRef<HTMLVideoElement>(null);
  const cameraCanvasRef = React.useRef<HTMLCanvasElement>(null);

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(t => t.stop());
      setCameraStream(null);
    }
    setIsCameraOpen(false);
  };

  const startCamera = async (facing: 'environment' | 'user' = 'environment') => {
    try {
      if (cameraStream) {
        cameraStream.getTracks().forEach(t => t.stop());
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
        if (cameraVideoRef.current) {
          cameraVideoRef.current.srcObject = stream;
          cameraVideoRef.current.play().catch(() => {});
        }
      }, 150);
    } catch (err) {
      console.warn('Camera access failed:', err);
      alert('Camera could not be accessed. Please allow camera permissions or use Choose from Gallery.');
    }
  };

  const capturePhoto = async () => {
    if (!cameraVideoRef.current || !cameraCanvasRef.current) return;
    const v = cameraVideoRef.current;
    const c = cameraCanvasRef.current;
    c.width = v.videoWidth || 640;
    c.height = v.videoHeight || 480;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    setIsCameraCapturing(true);
    ctx.drawImage(v, 0, 0, c.width, c.height);
    c.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], `Piece_Proof_${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopCamera();
        const formData = new FormData();
        formData.append('files', file);
        try {
          const res = await uploadFiles(formData).unwrap();
          if (res?.urls && res.urls.length > 0) {
            setEditPieceDims(prev => ({ ...prev, photoUrl: res.urls[0] }));
          }
        } catch (e: any) {
          alert(e?.data?.message || e?.message || 'Error uploading photo');
        } finally {
          setIsCameraCapturing(false);
        }
      } else {
        setIsCameraCapturing(false);
      }
    }, 'image/jpeg', 0.92);
  };

  const handlePiecePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('files', file);
    try {
      const res = await uploadFiles(formData).unwrap();
      if (res?.success && res.urls?.length > 0) {
        setEditPieceDims(prev => ({ ...prev, photoUrl: res.urls[0] }));
      } else {
        alert('Failed to upload photo');
      }
    } catch (err: any) {
      alert(err?.data?.message || err?.message || 'Error uploading photo');
    } finally {
      e.target.value = '';
    }
  };

  const handleDeletePiece = async (pieceId: string) => {
    if (window.confirm('Are you sure you want to delete this tracked item?')) {
      try {
        await deletePiece(pieceId).unwrap();
        refetchSlabs();
      } catch (err) {
        console.error(err);
        alert('Failed to delete item');
      }
    }
  };

  const handleEditPieceSave = async () => {
    if (!editingPiece) return;

    const l = parseFloat(editPieceDims.length) || 0;
    const w = parseFloat(editPieceDims.width) || 0;
    const t = parseFloat(editPieceDims.thickness) || 0;
    const u = String(editPieceDims.unit || effectiveDimUnit || 'inch').toLowerCase();
    const isFt = u === 'feet' || u === 'sq_ft' || u === 'sqft' || u === 'sq.ft' || u === 'ft';
    const isMM = u === 'mm';
    const unitLabel = isFt ? 'Feet' : (isMM ? 'MM' : 'Inch');
    const calcSqFt = (
      isFt
        ? l * w
        : isMM
        ? (l * w) / 92903.04
        : (l * w) / 144
    ).toFixed(2);
    const sizeFormatted = (l > 0 && w > 0)
      ? `${l}L x ${w}W ${unitLabel}${t ? ` | ${t}MM` : ''} (${calcSqFt} Sq.Ft)`
      : (editingPiece.size || '');

    // Validate against slab area limit
    const slabArea = calculateAreaFromSize(slab.size, rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
    if (slabArea > 0 && l > 0 && w > 0) {
      let otherPiecesArea = 0;
      (slab.pieces || []).forEach((p: any) => {
        if (p.id === editingPiece.id) return;
        if (p.size) {
          otherPiecesArea += calculateAreaFromSize(p.size, (p as any).unit || rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
        } else if (p.length && p.width) {
          otherPiecesArea += calculateAreaFromSize(`${p.length}L x ${p.width}W`, (p as any).unit || rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
        }
      });
      const newPieceArea = parseFloat(calcSqFt) || 0;
      const totalArea = Math.round((otherPiecesArea + newPieceArea) * 100) / 100;
      const roundedSlabArea = Math.round(slabArea * 100) / 100;
      if (roundedSlabArea > 0 && totalArea > roundedSlabArea + 0.05) {
        alert(
          `Total piece area (${totalArea.toFixed(2)} Sq.Ft) exceeds Main Stone Limit (${roundedSlabArea.toFixed(2)} Sq.Ft)!\n` +
          `Please reduce the length/width so total pieces do not exceed ${roundedSlabArea.toFixed(2)} Sq.Ft.`
        );
        return;
      }
    }

    try {
      await updatePiece({
        id: editingPiece.id,
        data: {
          productName: editingPiece.productName || '',
          size: sizeFormatted,
          status: editPieceDims.status || 'pending'
        }
      }).unwrap();

      // Register with quickCompletePiece so approvals, pieceLogs & productionLogs sync immediately
      if (slab?.id) {
        try {
          await quickCompletePiece({
            slabId: slab.id,
            pieceId: editingPiece.id,
            machineId: editPieceDims.machineId || undefined,
            photoUrl: editPieceDims.photoUrl || undefined,
            stage: stageFormatted || slab.stage || 'Production',
            status: editPieceDims.status || 'pending',
            startTime: editPieceDims.startTime ? new Date(editPieceDims.startTime).toISOString() : new Date().toISOString(),
            endTime: new Date().toISOString(),
            remarks: editPieceDims.remarks || undefined
          }).unwrap();
        } catch (qcErr) {
          console.warn('Quick complete piece error:', qcErr);
        }
      }

      refetchSlabs();
      refetchProductionLogs();
      refetchMachineLogs?.();
      setEditingPiece(null);
    } catch (err: any) {
      console.error('Failed to update piece:', err);
      alert(`Failed to update item: ${err?.data?.message || err?.message || 'Server error'}`);
    }
  };

  const handleOpenEditPiece = (p: any) => {
    if (!p) return;
    let length = '';
    let width = '';
    let thickness = '';
    let unit = effectiveDimUnit || 'inch';
    if (p.size) {
      const lMatch = p.size.match(/(\d+(?:\.\d+)?)\s*L/i) || p.size.match(/^(\d+(?:\.\d+)?)/);
      const wMatch = p.size.match(/(\d+(?:\.\d+)?)\s*W/i) || p.size.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
      const tMatch = p.size.match(/\|\s*(\d+(?:\.\d+)?)\s*MM/i) || p.size.match(/(\d+(?:\.\d+)?)\s*MM/i);
      if (lMatch) length = lMatch[1];
      if (wMatch) width = wMatch[1];
      if (tMatch) thickness = tMatch[1];
      
      const pStr = String(p.size).toLowerCase();
      const pBeforePipe = (pStr.split('|')[0].split('(')[0] || '').replace(/\s*x\s*\d+\s*mm/gi, '');
      if (pBeforePipe.includes('inch') || pBeforePipe.includes('"') || pBeforePipe.includes('(inch)') || pBeforePipe.includes('inches')) {
        unit = 'inch';
      } else if (pBeforePipe.includes('feet') || /\bft\b/.test(pBeforePipe) || pBeforePipe.includes('sq_ft') || pBeforePipe.includes('sqft') || pBeforePipe.includes("'") || pBeforePipe.includes('(feet)') || pBeforePipe.includes('(ft)')) {
        unit = 'feet';
      } else if (/\bmm\b/.test(pBeforePipe) || pBeforePipe.includes('(mm)')) {
        unit = 'mm';
      } else if ((p as any).unit) {
        const u = String((p as any).unit).toLowerCase();
        unit = u === 'mm' ? 'mm' : (u === 'feet' || u === 'ft' || u === 'sq_ft' || u === 'sqft') ? 'feet' : 'inch';
      } else {
        const eff = String(effectiveDimUnit || 'inch').toLowerCase();
        unit = eff === 'mm' ? 'mm' : (eff === 'feet' || eff === 'ft' || eff === 'sq_ft' || eff === 'sqft') ? 'feet' : 'inch';
      }
    } else if ((p as any).unit) {
      const u = String((p as any).unit).toLowerCase();
      unit = u === 'mm' ? 'mm' : (u === 'feet' || u === 'ft' || u === 'sq_ft' || u === 'sqft') ? 'feet' : 'inch';
    }

    const normCurStage = (stageFormatted || 'Production').toLowerCase();
    const pieceMachineLog = stageFormatted === 'Production'
      ? machineLogs?.find((ml: any) => ml.productId === p.id)
      : null;
    const pieceLogsList = (p.logs && Array.isArray(p.logs))
      ? p.logs.filter((l: any) => String(l.stage || '').toLowerCase().startsWith(normCurStage))
      : [];
    const latestPieceLog = pieceLogsList[0] || pieceLogsList[pieceLogsList.length - 1];
    const pieceProdLog = productionLogs?.find((l: any) =>
      (l.pieceIds?.includes(p.id) || l.productId === p.id) &&
      String(l.stage || '').toLowerCase().startsWith(normCurStage)
    );

    const savedMachineId = pieceMachineLog?.machineId || latestPieceLog?.machineId || pieceProdLog?.machineId || '';
    const savedPhotoUrl = latestPieceLog?.endPhotoUrl || latestPieceLog?.startPhotoUrl || pieceProdLog?.startPhotos?.unit || pieceProdLog?.startPhotos?.machine || pieceMachineLog?.unitPhotoUrl || pieceMachineLog?.machinePhotoUrl || '';
    const savedRemarks = pieceMachineLog?.remarks || latestPieceLog?.remarks || pieceProdLog?.remarks || '';
    const savedStartTime = pieceMachineLog?.startTime 
      ? formatDateTimeLocal(new Date(pieceMachineLog.startTime))
      : latestPieceLog?.startTime
      ? formatDateTimeLocal(new Date(latestPieceLog.startTime))
      : formatDateTimeLocal();
    const savedEndTime = formatDateTimeLocal(new Date());
    const isStageAlreadyDone = Boolean(
      latestPieceLog && (latestPieceLog.status === 'completed' || latestPieceLog.status === 'approved')
    ) || Boolean(
      pieceProdLog && (pieceProdLog.approvalStatus === 'approved' || pieceProdLog.approvalStatus === 'completed')
    );

    setEditPieceDims({
      length,
      width,
      thickness,
      unit,
      status: isStageAlreadyDone ? 'completed' : (stageFormatted === 'Production' ? (p.status || 'pending') : 'pending'),
      machineId: savedMachineId,
      startTime: savedStartTime,
      endTime: savedEndTime,
      photoUrl: savedPhotoUrl,
      remarks: savedRemarks
    });
    setEditingPiece(p);
  };

  const handleOpenQuickMachineStart = (p: any) => {
    setQuickMachinePiece(p);
    setQuickSelectedMachineId(machines[0]?.id || machines[0]?._id || '');
    setQuickStartTime(formatDateTimeLocal());
  };

  const handleConfirmQuickMachineStart = async () => {
    if (!quickMachinePiece || !quickSelectedMachineId) return;
    try {
      await quickCompletePiece({
        slabId: slab.id,
        pieceId: quickMachinePiece.id,
        machineId: quickSelectedMachineId,
        stage: stageFormatted || slab.stage || 'Production',
        status: 'in_progress',
        startTime: quickStartTime || new Date().toISOString()
      }).unwrap();

      refetchSlabs();
      refetchProductionLogs();
      refetchMachineLogs?.();
      setQuickMachinePiece(null);
    } catch (err: any) {
      alert(err?.data?.message || err?.message || 'Error turning ON machine');
    }
  };

  const handleQuickMachineStop = async (p: any) => {
    if (!window.confirm(`Turn OFF machine for ${p.productName || `Piece #${p.pieceNumber}`} and mark as completed?`)) return;
    try {
      const pMachineLog = machineLogs?.find((m: any) => m.productId === p.id);
      await quickCompletePiece({
        slabId: slab.id,
        pieceId: p.id,
        machineId: pMachineLog?.machineId || undefined,
        stage: stageFormatted || slab.stage || 'Production',
        status: 'completed',
        startTime: pMachineLog?.startTime ? new Date(pMachineLog.startTime).toISOString() : undefined,
        endTime: new Date().toISOString()
      }).unwrap();

      refetchSlabs();
      refetchProductionLogs();
      refetchMachineLogs?.();
    } catch (err: any) {
      alert(err?.data?.message || err?.message || 'Error turning OFF machine');
    }
  };

  if (stageFormatted === 'Packing') {
    return (
      <PackingWorkspace
        projectId={projectId || ''}
        projectName={project?.name || ''}
        slab={slab || (slabs && slabs[0]) || {}}
        slabs={slabs || []}
        productionLogs={productionLogs || []}
        onRefresh={() => {
          refetchSlabs();
          refetchProductionLogs();
        }}
      />
    );
  }

  if (stageFormatted === 'Dispatch') {
    return (
      <DispatchWorkspace
        projectId={projectId || ''}
        projectName={project?.name || ''}
        slab={slab || (slabs && slabs[0]) || {}}
        slabs={slabs || []}
        productionLogs={productionLogs || []}
        onRefresh={() => {
          refetchSlabs();
          refetchProductionLogs();
        }}
      />
    );
  }

  if (!slab) return <Typography sx={{ p: 3 }}>Loading...</Typography>;

  const matchedProductForUI = project?.quotations?.[0]?.products?.find((p: any) => p.category === slab?.name);
  const qtyToProcess = matchedProductForUI?.qty ? Number(matchedProductForUI.qty) : 1;

  const getFilteredPieceModels = () => {
    const piecesList = visibleSlabPieces;
    const filteredPieces = piecesList.filter((p: any) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const pName = String(p.productName || (p.pieceNumber ? `Piece ${p.pieceNumber}` : '')).toLowerCase();
      const mName = (logs.find((l: any) => l.pieceIds?.includes(p.id))?.machine?.name || '').toLowerCase();
      const vendor = String(p.vendorName || '').toLowerCase();
      const size = String(p.size || '').toLowerCase();
      return pName.includes(q) || mName.includes(q) || vendor.includes(q) || size.includes(q);
    });

    const formatDateTime = (dateString?: string) => {
      if (!dateString) return '-';
      const d = new Date(dateString);
      return `${d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })} | ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    };

    const stages = ['Production', 'Bridge Cutting', 'Polishing', 'Packing', 'Dispatch'];

    return filteredPieces.map((p: any, idx: number) => {
      let pLog = logs.find((log: any) => log.pieceIds?.includes(p.id) || (!log.pieceIds?.length && (log.slabId === p.id || log.productId === p.id)));
      if (!pLog && logs.length > 0) {
        pLog = logs.find((log: any) => !log.pieceIds || log.pieceIds.length === 0);
      }

      const mLog = (pLog?.parentLogId ? machineLogs?.find((m: any) => m.id === pLog.parentLogId) : null)
        || machineLogs?.find((m: any) => m.productId === p.id);
      const mName = mLog?.machine?.name || machines.find((m: any) => (m.id || m._id) === mLog?.machineId)?.name || pLog?.machine?.name || '';
      const vendorName = pLog?.vendorName || '';

      const startDate = mLog?.startTime
        ? new Date(mLog.startTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) + ' ' + new Date(mLog.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : (p.logs && p.logs[0]?.startTime ? new Date(p.logs[0].startTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) + ' ' + new Date(p.logs[0].startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-');

      const endDate = mLog?.endTime
        ? new Date(mLog.endTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) + ' ' + new Date(mLog.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : (mLog?.status === 'active' || p.status === 'in_progress' ? 'Running (ON)...' : (p.logs && p.logs[0]?.endTime ? new Date(p.logs[0].endTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) + ' ' + new Date(p.logs[0].endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'));

      const pieceProductionLogs = productionLogs?.filter((l: any) => l.pieceIds?.includes(p.id) || (!l.pieceIds?.length && (l.slabId === p.id || l.productId === p.id))) || [];
      const stageLogs = pieceProductionLogs.filter((l: any) =>
        l.stage === stageFormatted ||
        l.stage === `${stageFormatted} Work` ||
        String(l.stage || '').toLowerCase().startsWith(stageFormatted.toLowerCase())
      );
      const outLog = stageLogs.find((l: any) => l.transactionType === 'OUT' && l.approvalStatus === 'approved');
      const inLog = stageLogs.find((l: any) => l.transactionType === 'IN' && l.approvalStatus === 'approved');
      const stagePieceLog = (p.logs && Array.isArray(p.logs))
        ? p.logs.find((l: any) => String(l.stage || '').toLowerCase().startsWith(stageFormatted.toLowerCase()) && (l.status === 'completed' || l.status === 'approved'))
        : null;

      const outDate = formatDateTime(outLog?.createdAt);
      const inDate = formatDateTime(inLog?.createdAt || stagePieceLog?.endTime || stagePieceLog?.createdAt);

      const pieceStageNorm = (p.stage || 'Production').split(' - ')[0].replace(' Work', '').trim();
      const pieceIdx = stages.indexOf(pieceStageNorm);
      const viewIdx = stages.indexOf(stageFormatted);
      const hasStageLogDone = p.logs && p.logs.some((l: any) => {
        const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
        return (lStage === stageFormatted || lStage.startsWith(stageFormatted)) && (l.status === 'completed' || l.status === 'approved');
      });

      let displayStatus = 'pending';
      if (p.status !== 'pending' && p.status !== 'not_started') {
        if (hasStageLogDone || pieceIdx > viewIdx) displayStatus = 'completed';
        else if (pieceIdx === viewIdx) displayStatus = p.status;
      }

      const cleanPieceName = String(p.productName || (p.pieceNumber ? `Piece ${p.pieceNumber}` : '')).replace(' (Cut Piece)', '').replace(' (Full Slab)', '').replace('(Cut Piece)', '').replace('(Full Slab)', '').trim();

      return { p, idx, pLog, mLog, mName, vendorName, startDate, endDate, inDate, outDate, displayStatus, pieceProductionLogs, cleanPieceName };
    });
  };

  const renderWorkstationChip = (item: ReturnType<typeof getFilteredPieceModels>[number]) => {
    const { p, pLog, mLog, mName, vendorName, displayStatus, pieceProductionLogs } = item;
    if (mName) {
      return (
        <Chip
          label={mName}
          size="small"
          sx={{
            bgcolor: (mLog?.status === 'active' || p.status === 'in_progress') ? '#FEF3C7' : '#F1F5F9',
            color: (mLog?.status === 'active' || p.status === 'in_progress') ? '#B45309' : '#1E293B',
            border: (mLog?.status === 'active' || p.status === 'in_progress') ? '1px solid #FCD34D' : 'none',
            fontWeight: 800,
            fontSize: '0.72rem',
            borderRadius: 1
          }}
        />
      );
    }
    if (vendorName) {
      return <Chip label={vendorName} size="small" sx={{ bgcolor: '#F8FAFC', color: '#334155', fontWeight: 700, fontSize: '0.72rem', borderRadius: 1 }} />;
    }
    if (displayStatus === 'completed' || p.status === 'completed') {
      return (
        <Chip
          label={pLog?.worker?.name || pLog?.operator?.name || pieceProductionLogs?.[0]?.worker?.name || currentUser?.name || 'Admin User'}
          size="small"
          sx={{ bgcolor: '#F0FDF4', color: '#166534', border: '1px solid #BBF7D0', fontWeight: 700, fontSize: '0.72rem', height: 22, borderRadius: 1 }}
        />
      );
    }
    return <Typography variant="caption" sx={{ color: '#94A3B8' }}>Unassigned</Typography>;
  };

  const renderStageResourceCell = (item: ReturnType<typeof getFilteredPieceModels>[number]) => {
    const { p, pLog, vendorName, displayStatus, pieceProductionLogs, cleanPieceName } = item;
    if (stageFormatted === 'Polishing' || stageFormatted === 'Bridge Cutting') {
      const polishLog = pieceProductionLogs.find((l: any) => (l.stage?.startsWith(stageFormatted) || l.stage === stageFormatted) && (l.approvalStatus === 'approved' || l.approvalStatus === 'completed'));
      const isVendor = !!(polishLog?.vendorName || p.vendorName || (vendorName && !pLog?.machine));
      const vendorLabel = polishLog?.vendorName || p.vendorName || vendorName;
      const isCompletedOrLogged = displayStatus === 'completed' || !!polishLog;

      if (isVendor && vendorLabel) {
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.85rem' }}>
              {vendorLabel}
            </Typography>
            <Chip label="Job Work" size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800, bgcolor: '#FFF7ED', color: '#EA580C', border: '1px solid #FFEDD5' }} />
          </Box>
        );
      }
      if (isCompletedOrLogged) {
        const loggedName = polishLog?.worker?.name || polishLog?.operator?.name || pieceProductionLogs?.[0]?.worker?.name || currentUser?.name || 'Admin User';
        return (
          <Chip
            label={loggedName}
            size="small"
            sx={{ bgcolor: '#F0FDF4', color: '#166534', border: '1px solid #BBF7D0', fontWeight: 700, fontSize: '0.72rem', height: 22, borderRadius: 1 }}
          />
        );
      }
      return <Typography variant="caption" sx={{ color: '#94A3B8' }}>—</Typography>;
    }

    const hasAllocatedMaterial = Boolean(
      (p.sourceMaterialId && p.sourceMaterial) ||
      (p.sourceMaterial?.inventory) ||
      (p.vendorName && p.sourceMaterial)
    );
    if (!hasAllocatedMaterial) return <Typography variant="caption" sx={{ color: '#94A3B8' }}>—</Typography>;

    const rawDimStr = p.vendorName || (p.sourceMaterial?.inventory ? `${p.sourceMaterial.inventory.length}ft x ${p.sourceMaterial.inventory.width}ft${p.sourceMaterial.inventory.thickness ? ` | ${p.sourceMaterial.inventory.thickness}MM` : ''}` : '');
    const matName = p.sourceMaterial?.inventory?.itemName || slab?.inventory?.itemName || '';
    const blockNum = p.sourceMaterial?.inventory?.blockNumber || slab?.inventory?.blockNumber || '';
    if (!rawDimStr && !matName) return <Typography variant="caption" sx={{ color: '#94A3B8' }}>—</Typography>;

    let rawSqFt = 0;
    let primaryDim = '';
    let thickStr = '';

    if (rawDimStr) {
      if (rawDimStr.includes('|')) {
        const afterPipe = rawDimStr.split('|')[1]?.trim();
        const tMatch = afterPipe?.match(/(\d+(?:\.\d+)?)\s*MM/i);
        if (tMatch) thickStr = `${tMatch[1]}MM`;
      }
      if (!thickStr && p.sourceMaterial?.inventory?.thickness) thickStr = `${p.sourceMaterial.inventory.thickness}MM`;
      if (!thickStr && p.size && p.size.includes('|')) {
        const tMatch = p.size.split('|')[1]?.match(/(\d+(?:\.\d+)?)\s*MM/i);
        if (tMatch) thickStr = `${tMatch[1]}MM`;
      }
      const sqftMatch = rawDimStr.match(/(\d+(?:\.\d+)?)\s*Sq\.?Ft/i);
      if (sqftMatch) rawSqFt = parseFloat(sqftMatch[1]);
      const cleanMain = rawDimStr.split('|')[0].replace(/\([^)]+\)/g, '').trim();
      primaryDim = cleanMain;

      if (rawSqFt === 0) {
        const parts = cleanMain.split(/\s*[xX×]\s*/);
        let l = 0, w = 0;
        if (parts.length >= 2) {
          const lMatch = parts[0].match(/(\d+(?:\.\d+)?)/);
          const wMatch = parts[1].match(/(\d+(?:\.\d+)?)/);
          l = lMatch ? parseFloat(lMatch[1]) : 0;
          w = wMatch ? parseFloat(wMatch[1]) : 0;
        }
        if (l > 0 && w > 0) {
          const rawDimMainLower = (cleanMain.split('(')[0] || '').toLowerCase();
          const hasExplicitInch = rawDimMainLower.includes('inch') || rawDimMainLower.includes('"');
          const isFt = !hasExplicitInch && (/\b(?:ft|feet)\b/i.test(rawDimMainLower) || rawDimMainLower.includes('(ft)'));
          const isMM = !hasExplicitInch && !isFt && (/\bmm\b/i.test(rawDimMainLower) || ((l > 120 || w > 120) && !rawDimStr.toLowerCase().includes('inch')));
          rawSqFt = isMM ? (l * w) / 92903.04 : isFt ? l * w : (l * w) / 144;
        }
      }
    }

    const displayDim = primaryDim ? `${primaryDim}${thickStr && !primaryDim.includes(thickStr) ? ` | ${thickStr}` : ''}` : '';
    if (!displayDim && !rawDimStr && rawSqFt === 0) return <Typography variant="caption" sx={{ color: '#94A3B8' }}>—</Typography>;

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
          <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.84rem' }}>
            {displayDim || rawDimStr}
          </Typography>
          {rawSqFt > 0 && (
            <Chip
              label={`${rawSqFt.toFixed(2)} Sq.Ft`}
              size="small"
              sx={{ height: 18, fontSize: '0.68rem', fontWeight: 800, bgcolor: '#EFF6FF', color: '#1D4ED8', borderRadius: 1 }}
            />
          )}
          <Tooltip title="Remove / Unlink Raw Block">
            <IconButton
              size="small"
              onClick={async (e) => {
                e.stopPropagation();
                if (window.confirm(`Unlink raw block from ${cleanPieceName}?`)) {
                  await updatePiece({ id: p.id, vendorName: null, sourceMaterialId: null });
                  refetchSlabs();
                }
              }}
              sx={{ p: 0.2, color: '#94A3B8', '&:hover': { color: '#EF4444' } }}
            >
              <CloseIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
        </Box>
        {matName && (
          <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, fontSize: '0.72rem' }}>
            {matName}{blockNum ? ` • Block ${blockNum}` : ''}
          </Typography>
        )}
      </Box>
    );
  };

  const renderPieceDimensionsCell = (p: any) => {
    if (!p.size) return <Typography variant="caption" sx={{ color: '#94A3B8' }}>Standard</Typography>;
    const cleanSizeStr = String(p.size)
      .replace(/\s*\((?:mm|inch|inches|sq_ft|ft)\)/gi, '')
      .replace(/ x (\d+MM)/i, ' | $1')
      .replace(/ × (\d+MM)/i, ' | $1')
      .trim();
    const sizeLower = (p.size || '').toLowerCase();
    const pDimsPart = (sizeLower.split('|')[0].split('(')[0] || '').replace(/\s*x\s*\d+\s*mm/gi, '');
    let pUnit = dimensionUnitName;
    if (pDimsPart.includes('(inch)') || pDimsPart.includes('(inches)') || pDimsPart.includes('inch') || pDimsPart.includes('"')) {
      pUnit = 'Inches';
    } else if (pDimsPart.includes('(ft)') || pDimsPart.includes('(feet)') || pDimsPart.includes('feet') || /\bft\b/.test(pDimsPart) || pDimsPart.includes('sq_ft') || pDimsPart.includes('sqft') || pDimsPart.includes("'")) {
      pUnit = 'Feet';
    } else if (pDimsPart.includes('(mm)') || /\bmm\b/.test(pDimsPart)) {
      pUnit = 'MM';
    } else if ((p as any).unit) {
      const u = String((p as any).unit).toLowerCase();
      pUnit = u === 'mm' ? 'MM' : u === 'inch' ? 'Inches' : (u === 'feet' || u === 'ft' || u === 'sq_ft' || u === 'sqft') ? 'Feet' : dimensionUnitName;
    }
    const pArea = calculateAreaFromSize(p.size as string, pUnit.toLowerCase(), { ...matchedProduct, dimensionUnit: effectiveDimUnit });

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155', fontSize: '0.84rem' }}>
          {cleanSizeStr}
        </Typography>
        <Chip label={pUnit} size="small" sx={{ bgcolor: '#F1F5F9', color: '#475569', fontWeight: 700, fontSize: '0.68rem', height: 18, borderRadius: 1 }} />
        {pArea > 0 && (
          <Chip label={`${pArea} Sq.Ft`} size="small" sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', fontWeight: 800, fontSize: '0.68rem', height: 18, borderRadius: 1 }} />
        )}
      </Box>
    );
  };

  const renderPieceStatusChip = (displayStatus: string) => (
    <Chip
      icon={displayStatus === 'completed' ? <CheckCircleRoundedIcon sx={{ fontSize: '13px !important', color: '#059669 !important' }} /> : <CircleIcon sx={{ fontSize: '7px !important', color: displayStatus === 'pending' ? '#94A3B8 !important' : '#D97706 !important' }} />}
      label={displayStatus === 'completed' ? 'Completed' : displayStatus === 'pending' ? 'Not Started' : 'In Progress'}
      size="small"
      sx={{
        fontWeight: 800,
        fontSize: '0.72rem',
        height: 22,
        borderRadius: 1.5,
        ...(displayStatus === 'completed' ? { bgcolor: '#ECFDF5', color: '#059669' } :
            displayStatus === 'pending' ? { bgcolor: '#F1F5F9', color: '#64748B' } :
            { bgcolor: '#FFFBEB', color: '#D97706' })
      }}
    />
  );

  const renderMobilePieceCards = () => {
    const models = getFilteredPieceModels();
    if (models.length === 0) {
      return (
        <Box sx={{ py: 5, px: 2, textAlign: 'center', color: '#94A3B8' }}>
          <LayersRoundedIcon sx={{ fontSize: 40, color: '#CBD5E1', mb: 1, display: 'block', mx: 'auto' }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B' }}>
            {searchQuery ? 'No matching pieces found' : 'No products (slabs) found under production.'}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
            {searchQuery ? 'Try clearing the search query.' : 'Use the "Break into pieces?" option above to generate tracked pieces.'}
          </Typography>
        </Box>
      );
    }

    return (
      <Stack spacing={1.5} sx={{ p: 1.5 }}>
        {models.map((item) => {
          const { p, startDate, endDate, inDate, outDate, displayStatus, cleanPieceName } = item;
          return (
            <Card key={p.id} elevation={0} sx={{ p: 1.75, borderRadius: 3, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: 1.1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', wordBreak: 'break-word' }}>
                      {cleanPieceName}
                    </Typography>
                    {p.pieceNumber && !p.isVirtualPiece && (
                      <Chip label={`#${p.pieceNumber}`} size="small" sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', fontWeight: 800, fontSize: '0.68rem', height: 18, borderRadius: 1 }} />
                    )}
                  </Box>
                  <Box sx={{ mt: 0.75, display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                    {renderPieceStatusChip(displayStatus)}
                    {stageFormatted === 'Production' && renderWorkstationChip(item)}
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.25, flexShrink: 0 }}>
                  <IconButton size="small" onClick={() => setViewPiece(p)} aria-label="View Piece Details" sx={{ width: 34, height: 34, color: '#0284C7', bgcolor: '#F0F9FF' }}>
                    <VisibilityIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleOpenEditPiece(p)} aria-label="Edit Piece" sx={{ width: 34, height: 34, color: '#475569', bgcolor: '#F8FAFC' }}>
                    <EditIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDeletePiece(p.id)} aria-label="Delete Piece" sx={{ width: 34, height: 34, color: '#DC2626', bgcolor: '#FEF2F2' }}>
                    <DeleteIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </Box>
              </Box>

              <Box sx={{ p: 1, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25 }}>Dimensions</Typography>
                {renderPieceDimensionsCell(p)}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
                <Box sx={{ flex: '1 1 160px', minWidth: 0 }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25 }}>
                    {(stageFormatted === 'Polishing' || stageFormatted === 'Bridge Cutting') ? 'Workstation' : 'Used Raw Block'}
                  </Typography>
                  {renderStageResourceCell(item)}
                </Box>
                {stageFormatted === 'Production' && (startDate !== '-' || endDate !== '-') && (
                  <Box>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block' }}>Timing</Typography>
                    {startDate !== '-' && <Typography variant="caption" sx={{ color: '#475569', display: 'block', fontWeight: 600 }}>Start: {startDate}</Typography>}
                    {endDate !== '-' && <Typography variant="caption" sx={{ color: '#0F172A', display: 'block', fontWeight: 700 }}>End: {endDate}</Typography>}
                  </Box>
                )}
                {['Bridge Cutting', 'Polishing', 'Packing'].includes(stageFormatted) && (
                  <Box>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block' }}>Completed Date</Typography>
                    <Typography variant="caption" sx={{ color: inDate !== '-' ? '#059669' : '#94A3B8', fontWeight: 700 }}>{inDate}</Typography>
                  </Box>
                )}
                {stageFormatted === 'Dispatch' && (
                  <Box>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block' }}>Dispatched Date</Typography>
                    <Typography variant="caption" sx={{ color: outDate !== '-' ? '#DC2626' : '#94A3B8', fontWeight: 700 }}>{outDate}</Typography>
                  </Box>
                )}
              </Box>
            </Card>
          );
        })}
      </Stack>
    );
  };

  const renderTableRows = () => {
    const models = getFilteredPieceModels();
    if (models.length === 0) {
      return (
        <TableRow key="empty">
          <TableCell colSpan={10} align="center" sx={{ py: 6, color: '#94A3B8' }}>
            <LayersRoundedIcon sx={{ fontSize: 40, color: '#CBD5E1', mb: 1, display: 'block', mx: 'auto' }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B' }}>
              {searchQuery ? 'No matching pieces found' : 'No products (slabs) found under production.'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              {searchQuery ? 'Try clearing the search query.' : 'Use the "Break Slab" option above to generate tracked pieces.'}
            </Typography>
          </TableCell>
        </TableRow>
      );
    }

    return models.map((item) => {
      const { p, idx, startDate, endDate, inDate, outDate, displayStatus, cleanPieceName } = item;

      return (
        <TableRow key={p.id} sx={{ bgcolor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA', '&:hover': { bgcolor: '#F8FAFC' }, transition: 'background-color 0.15s ease' }}>
          {stageFormatted === 'Production' && (
            <TableCell sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
              {renderWorkstationChip(item)}
            </TableCell>
          )}

          <TableCell sx={{ py: 1.25, minWidth: 140 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.85rem' }}>
                {cleanPieceName}
              </Typography>
              {p.pieceNumber && !p.isVirtualPiece && (
                <Chip
                  label={`#${p.pieceNumber}`}
                  size="small"
                  sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', fontWeight: 800, fontSize: '0.68rem', height: 18, borderRadius: 1 }}
                />
              )}
            </Box>
          </TableCell>

          <TableCell sx={{ py: 1.25 }}>
            {renderStageResourceCell(item)}
          </TableCell>

          <TableCell sx={{ py: 1.25 }}>
            {renderPieceDimensionsCell(p)}
          </TableCell>

          {stageFormatted === 'Production' && (
            <TableCell sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
              {startDate === '-' && endDate === '-' ? (
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>—</Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  {startDate !== '-' && (
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, fontSize: '0.72rem' }}>
                      Start: {startDate}
                    </Typography>
                  )}
                  {endDate !== '-' && (
                    <Typography variant="caption" sx={{ color: '#0F172A', fontWeight: 700, fontSize: '0.72rem' }}>
                      End: {endDate}
                    </Typography>
                  )}
                </Box>
              )}
            </TableCell>
          )}

          {['Bridge Cutting', 'Polishing', 'Packing'].includes(stageFormatted) && (
            <TableCell sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', color: inDate !== '-' ? '#059669' : '#94A3B8', fontWeight: inDate !== '-' ? 700 : 400 }}>
                {inDate}
              </Typography>
            </TableCell>
          )}

          {stageFormatted === 'Dispatch' && (
            <TableCell sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', color: outDate !== '-' ? '#DC2626' : '#94A3B8', fontWeight: outDate !== '-' ? 700 : 400 }}>
                {outDate}
              </Typography>
            </TableCell>
          )}

          <TableCell sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
            {renderPieceStatusChip(displayStatus)}
          </TableCell>

          <TableCell align="right" sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
            <Box sx={{ display: 'inline-flex', gap: 0.5, justifyContent: 'flex-end', alignItems: 'center' }}>
              <Tooltip title="View Details">
                <IconButton size="small" onClick={() => setViewPiece(p)} sx={{ color: '#0284C7', '&:hover': { bgcolor: '#F0F9FF' } }}>
                  <VisibilityIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Edit Piece">
                <IconButton size="small" onClick={() => handleOpenEditPiece(p)} sx={{ color: '#475569', '&:hover': { bgcolor: '#F1F5F9' } }}>
                  <EditIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete Piece">
                <IconButton size="small" onClick={() => handleDeletePiece(p.id)} sx={{ color: '#DC2626', '&:hover': { bgcolor: '#FEF2F2' } }}>
                  <DeleteIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </TableCell>
        </TableRow>
      );
    });
  };

  const BASE_STAGES = ['Production', 'Bridge Cutting', 'Polishing', 'Packing', 'Dispatch'];
  const stageIdx = BASE_STAGES.indexOf(stageFormatted);
  
  const totalPieces = visibleSlabPieces.length;
  
  let completedPieces = 0;
  if (stageFormatted === 'Dispatch') {
    const directDispatchLogs = productionLogs?.filter((l: any) =>
      (l.stage === 'Dispatch' || l.stage === 'Dispatch Work') && l.approvalStatus === 'approved' &&
      (l.slabId === slab?.id || l.productName === slab?.name || l.productId === slab?.id || (l.pieceIds && l.pieceIds.some((pid: string) => slab.pieces?.some((p: any) => p.id === pid))))
    ) || [];
    const directQty = directDispatchLogs.reduce((sum: number, l: any) => sum + (l.quantityProduced || 0), 0);

    const packedLogs = productionLogs?.filter((l: any) => 
      (l.stage === 'Packing' || l.stage === 'Packing Work') && l.approvalStatus === 'approved' && 
      (l.slabId === slab?.id || l.productName === slab?.name || l.productId === slab?.id)
    ) || [];
    const allDispatchLogs = productionLogs?.filter((l: any) => (l.stage === 'Dispatch' || l.stage === 'Dispatch Work') && l.approvalStatus === 'approved') || [];
    
    const dispatchedPackedLogs = packedLogs.filter((pLog: any) => 
       allDispatchLogs.some((d: any) => {
         if (Array.isArray(pLog.pieceIds) && pLog.pieceIds.length > 0 && Array.isArray(d.pieceIds) && d.pieceIds.length > 0) {
           return pLog.pieceIds.some((id: string) => d.pieceIds.includes(id));
         }
         return d.boxCode && pLog.boxCode && d.boxCode.includes(pLog.boxCode);
       })
    );
    const packedDispatchedQty = dispatchedPackedLogs.reduce((sum: number, l: any) => sum + (l.quantityProduced || 0), 0);

    const pieceCompletedCount = (slab.pieces || []).filter((p: any) => {
      if (p.status === 'pending' || p.status === 'not_started') return false;
      const pStage = (p.stage || 'Production').split(' - ')[0].replace(' Work', '');
      return pStage === 'Dispatch' && p.status === 'completed';
    }).length;

    completedPieces = Math.max(directQty, packedDispatchedQty, pieceCompletedCount);
  } else if (stageFormatted === 'Packing') {
    const directLogsQty = productionLogs
      ?.filter((l: any) => (l.stage === 'Packing' || l.stage === 'Packing Work') && l.approvalStatus === 'approved' && (l.slabId === slab?.id || l.productName === slab?.name || l.productId === slab?.id || (l.pieceIds && l.pieceIds.some((pid: string) => slab.pieces?.some((p: any) => p.id === pid)))))
      .reduce((sum: number, l: any) => sum + (l.quantityProduced || 0), 0) || 0;

    const pieceCompletedCount = (slab.pieces || []).filter((p: any) => {
      if (p.status === 'pending' || p.status === 'not_started') return false;
      const normalizedPieceStage = (p.stage || 'Production').split(' - ')[0].replace(' Work', '');
      const hasCompletedLog = p.logs && p.logs.some((l: any) => {
        const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
        return (lStage === 'Packing' || lStage.startsWith('Packing')) && (l.status === 'completed' || l.status === 'approved');
      });
      return hasCompletedLog || (normalizedPieceStage === 'Packing' && p.status === 'completed');
    }).length;

    completedPieces = Math.max(directLogsQty, pieceCompletedCount);
  } else {
    completedPieces = visibleSlabPieces.filter((p: any) => {
      const stages = ['Production', 'Bridge Cutting', 'Polishing', 'Packing', 'Dispatch'];
      const pieceStageNormalized = (p.stage || 'Production').split(' - ')[0].replace(' Work', '').trim();
      const pieceIdx = stages.indexOf(pieceStageNormalized);
      const viewIdx = stages.indexOf(stageFormatted);
      if (pieceIdx > viewIdx) return true;
      if (pieceIdx === viewIdx && p.status === 'completed') return true;
      const hasCompletedLog = p.logs && p.logs.some((l: any) => {
        const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
        return (lStage === stageFormatted || lStage.startsWith(stageFormatted)) && (l.status === 'completed' || l.status === 'approved');
      });
      return Boolean(hasCompletedLog);
    }).length;
  }
  
  const pendingPieces = Math.max(0, totalPieces - completedPieces);
  const progressPercent = totalPieces > 0 ? Math.min(100, Math.round((completedPieces / totalPieces) * 100)) : 0;

  return (
    <Box sx={{ p: { xs: 1, sm: 1.5, md: 2 }, maxWidth: '100%', width: '100%', margin: '0 auto' }}>
      {/* HEADER & NAVIGATION BREADCRUMBS */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5, gap: 1.5 }}>
        <IconButton 
          onClick={() => navigate(-1)} 
          size="small"
          sx={{ 
            bgcolor: '#FFFFFF', 
            border: '1px solid #CBD5E1', 
            color: '#1E293B',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            '&:hover': { bgcolor: '#F8FAFC', borderColor: '#94A3B8' } 
          }}
        >
          <ArrowBackIcon fontSize="small" />
        </IconButton>
        <Breadcrumbs sx={{ minWidth: 0, '& .MuiBreadcrumbs-ol': { flexWrap: 'wrap' }, '& .MuiBreadcrumbs-separator': { color: '#94A3B8' } }}>
          <Link color="inherit" sx={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', color: '#64748B', '&:hover': { color: '#0284C7' } }} onClick={() => navigate('/projects')}>Projects</Link>
          <Link color="inherit" sx={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', color: '#64748B', '&:hover': { color: '#0284C7' } }} onClick={() => navigate(`/projects/${projectId}`)}>{project?.name || 'Project'}</Link>
          <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#1E293B', wordBreak: 'break-word' }}>{slab.name}</Typography>
        </Breadcrumbs>
      </Box>

      {/* DASHBOARD UNIFIED BANNER */}
      <Paper elevation={0} sx={{ 
        mb: 4, 
        borderRadius: { xs: 3, sm: 4 }, 
        bgcolor: '#FFFFFF', 
        border: '1px solid #E2E8F0',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
      }}>
        {/* Top Section: Title & Spec Info */}
        <Box sx={{ p: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 2.5 }, borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 2, sm: 3 } }}>
          <Box sx={{ minWidth: 0, flex: '1 1 240px' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.25, flexWrap: 'wrap' }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px', textTransform: 'capitalize', fontSize: { xs: '1.2rem', sm: '1.5rem' }, wordBreak: 'break-word' }}>
                {slab.name} - {stageDisplayLabel} Workspace
              </Typography>
            </Box>
            
            {slab.size && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 2, px: 1.5, py: 0.5, maxWidth: '100%' }}>
                    <StraightenRoundedIcon sx={{ fontSize: 16, color: '#64748B', flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155', fontSize: '0.82rem', wordBreak: 'break-word' }}>
                      Spec: {slab.size}
                    </Typography>
                  </Box>
                  {isPiecesUnit ? (
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', bgcolor: '#F1F5F9', borderRadius: 1.5, px: 1.25, py: 0.35, border: '1px solid #CBD5E1' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', mr: 0.75, fontSize: '0.75rem' }}>
                        Pieces &rarr;
                      </Typography>
                      <Select
                        size="small"
                        variant="standard"
                        disableUnderline
                        value={effectiveDimUnit}
                        onChange={(e) => setSelectedDimUnit(e.target.value)}
                        sx={{
                          fontWeight: 800,
                          fontSize: '0.75rem',
                          color: '#0F172A',
                          '& .MuiSelect-select': { py: 0, pr: '18px !important' },
                          '& .MuiSvgIcon-root': { fontSize: 16, right: 0 }
                        }}
                      >
                        <MenuItem value="mm" sx={{ fontSize: '0.78rem', fontWeight: 700 }}>MM</MenuItem>
                        <MenuItem value="inch" sx={{ fontSize: '0.78rem', fontWeight: 700 }}>Inches</MenuItem>
                        <MenuItem value="feet" sx={{ fontSize: '0.78rem', fontWeight: 700 }}>Feet</MenuItem>
                      </Select>
                    </Box>
                  ) : (
                    <Chip label={combinedUnitDisplay} size="small" sx={{ bgcolor: '#F1F5F9', color: '#475569', fontWeight: 700, fontSize: '0.75rem', height: 28, borderRadius: 1.5 }} />
                  )}
                  {(matchedProduct || slabAreaLimit > 0) && (
                    <Chip label={`${slabAreaLimit} Sq.Ft`} size="small" sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', fontWeight: 700, fontSize: '0.75rem', height: 28, border: '1px solid #BFDBFE', borderRadius: 1.5 }} />
                  )}
                </Box>
            )}
          </Box>
          
          {/* Break Slab Spec Toggle */}
          {stageFormatted === 'Production' && (
             <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'space-between', sm: 'flex-start' }, width: { xs: '100%', sm: 'auto' }, gap: 1.5, bgcolor: '#F8FAFC', p: 0.75, pr: { xs: 0.75, sm: 1.5 }, borderRadius: 2.5, border: '1px solid #E2E8F0', flexWrap: 'wrap' }}>
               <Typography variant="body2" sx={{ fontWeight: 800, color: '#334155', ml: 1 }}>Break into pieces?</Typography>
               <ToggleButtonGroup
                  value={cutPiecesOption}
                  exclusive
                  onChange={async (e, val) => {
                    const nextVal = val !== null ? val : null;
                    setCutPiecesOption(nextVal);
                    if (nextVal === 'yes') {
                      // Delete untouched default single full-slab piece so admin gets a clean table without ghost full-slab area eating the limit
                      const defaultPiecesToRemove = visibleSlabPieces.filter((p: any) => isDefaultFullSlabPiece(p, visibleSlabPieces));
                      const remainingAfterDelete = visibleSlabPieces.filter((p: any) => !defaultPiecesToRemove.some((d: any) => d.id === p.id));

                      if (defaultPiecesToRemove.length > 0) {
                        setHiddenDefaultPieceIds((prev) => Array.from(new Set([...prev, ...defaultPiecesToRemove.map((p: any) => p.id)])));
                        try {
                          await Promise.all(defaultPiecesToRemove.map((p: any) => deletePiece(p.id).unwrap()));
                          await refetchSlabs();
                        } catch (err) {
                          console.warn("Error deleting default full-slab piece:", err);
                        }
                      }

                      if (piecesData.length === 0) {
                        const defaultUnit = (effectiveDimUnit === 'feet' || effectiveDimUnit === 'ft' || effectiveDimUnit === 'sq_ft' || effectiveDimUnit === 'sqft')
                          ? 'feet'
                          : (effectiveDimUnit === 'mm' ? 'mm' : 'inch');
                        const nextPieceNum = remainingAfterDelete.length > 0
                          ? Math.max(...remainingAfterDelete.map((p: any) => Number(p.pieceNumber) || 0)) + 1
                          : 1;
                        setPiecesData([{
                          pieceNumber: nextPieceNum,
                          baseName: slab.name,
                          name: `${slab.name}.${nextPieceNum}`,
                          l: 0,
                          w: 0,
                          t: 0,
                          unit: defaultUnit
                        }]);
                      }
                    } else if (nextVal === 'no') {
                      setPiecesData([]);
                      // If the slab currently has 0 pieces (e.g. default piece was removed on YES), immediately restore the default full-slab entry
                      if (visibleSlabPieces.length === 0) {
                        await handleProcessSingleFullSlab();
                      }
                    }
                  }}
                  sx={{ 
                    bgcolor: '#FFFFFF', 
                    p: 0.5,
                    borderRadius: 2,
                    border: '1px solid #E2E8F0',
                    '& .MuiToggleButton-root': { 
                      py: 0.4, 
                      px: 2, 
                      fontWeight: 800, 
                      fontSize: '0.75rem',
                      border: 'none',
                      borderRadius: 1.5,
                      color: '#64748B',
                      transition: 'all 0.15s ease'
                    },
                    '& .MuiToggleButton-root:hover': { bgcolor: '#F1F5F9' },
                    '& .MuiToggleButton-root[value="yes"].Mui-selected': { bgcolor: '#059669', color: '#FFFFFF !important', boxShadow: '0 2px 6px rgba(5,150,105,0.3)' },
                    '& .MuiToggleButton-root[value="no"].Mui-selected': { bgcolor: '#1E293B', color: '#FFFFFF !important', boxShadow: '0 2px 6px rgba(30,41,59,0.3)' }
                  }}
                >
                  <ToggleButton value="yes">YES</ToggleButton>
                  <ToggleButton value="no">NO</ToggleButton>
                </ToggleButtonGroup>
             </Box>
          )}
        </Box>

        {/* Bottom Section: KPIs and Progress */}
        <Box sx={{ bgcolor: '#F8FAFC', p: { xs: 2, sm: 3 } }}>
           <Grid container spacing={4} sx={{ alignItems: 'center' }}>
             {/* Left side: The 3 stats */}
             <Grid size={{ xs: 12, md: 7 }}>
                <Box sx={{ display: 'flex', gap: { xs: 2, sm: 4 }, justifyContent: { xs: 'space-between', md: 'flex-start' }, flexWrap: 'wrap' }}>
                   {/* Stat 1 */}
                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: '#DBEAFE', color: '#1D4ED8' }}>
                        <ViewModuleIcon sx={{ fontSize: 24 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{totalPieces}</Typography>
                        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, mt: 0.5, display: 'block', textTransform: 'uppercase', fontSize: '0.65rem' }}>Total Pieces</Typography>
                      </Box>
                   </Box>
                   
                   <Divider orientation="vertical" flexItem sx={{ borderColor: '#E2E8F0', display: { xs: 'none', sm: 'block' } }} />

                   {/* Stat 2 */}
                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: '#D1FAE5', color: '#059669' }}>
                        <CheckCircleRoundedIcon sx={{ fontSize: 24 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 900, color: '#059669', lineHeight: 1 }}>{completedPieces}</Typography>
                        <Typography variant="caption" sx={{ color: '#059669', fontWeight: 700, mt: 0.5, display: 'block', textTransform: 'uppercase', fontSize: '0.65rem' }}>Completed</Typography>
                      </Box>
                   </Box>

                   <Divider orientation="vertical" flexItem sx={{ borderColor: '#E2E8F0', display: { xs: 'none', sm: 'block' } }} />

                   {/* Stat 3 */}
                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: '#FEF3C7', color: '#D97706' }}>
                        <PendingActionsIcon sx={{ fontSize: 24 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 900, color: '#D97706', lineHeight: 1 }}>{pendingPieces}</Typography>
                        <Typography variant="caption" sx={{ color: '#D97706', fontWeight: 700, mt: 0.5, display: 'block', textTransform: 'uppercase', fontSize: '0.65rem' }}>Not Started</Typography>
                      </Box>
                   </Box>
                </Box>
             </Grid>
             
             {/* Right side: Progress Bar */}
             <Grid size={{ xs: 12, md: 5 }}>
                <Box sx={{ bgcolor: '#FFFFFF', p: 2, borderRadius: 3, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5, alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', letterSpacing: '0.5px' }}>STAGE PROGRESS</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: '#059669', fontSize: '0.8rem' }}>{progressPercent}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={progressPercent} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4, 
                      bgcolor: '#F1F5F9',
                      '& .MuiLinearProgress-bar': { bgcolor: '#059669', borderRadius: 4 } 
                    }} 
                  />
                  <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, mt: 1, display: 'block', textAlign: 'right', fontSize: '0.65rem' }}>
                    {completedPieces} of {totalPieces} Pieces Finished
                  </Typography>
                </Box>
             </Grid>
           </Grid>
        </Box>
      </Paper>

      {/* PROCESS FULL SLAB PROMPT (fallback only if table is still empty) */}
      {cutPiecesOption === 'no' && stageFormatted === 'Production' && visibleSlabPieces.length === 0 && !isSaving && (
        <Paper elevation={0} sx={{ p: 3.5, mb: 4, borderRadius: 3.5, border: '2px dashed #CBD5E1', bgcolor: '#FFFFFF' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
                Process Single Full Slab
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
                This creates exactly 1 full-size piece corresponding to the slab specification and moves it into the tracking queue.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button variant="outlined" onClick={() => setCutPiecesOption(null)} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, borderColor: '#CBD5E1', color: '#64748B' }}>
                Cancel
              </Button>
              <Button 
                variant="contained" 
                onClick={handleProcessSingleFullSlab} 
                disabled={isSaving}
                sx={{ 
                  borderRadius: 2.5, 
                  bgcolor: '#1E293B', 
                  color: '#FFFFFF', 
                  fontWeight: 800, 
                  textTransform: 'none',
                  px: 3,
                  '&:hover': { bgcolor: '#0F172A' } 
                }}
              >
                {isSaving ? 'Processing...' : 'Confirm Full Slab Entry'}
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {/* GENERATE CUSTOM PIECES MATRIX */}
      {cutPiecesOption === 'yes' && stageFormatted === 'Production' && (
        <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5, md: 4 }, mb: 4, borderRadius: { xs: 3, sm: 4 }, border: '1px solid #FDE68A', bgcolor: '#FFFDF5', boxShadow: '0 4px 20px rgba(217, 119, 6, 0.04)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AutoAwesomeRoundedIcon sx={{ color: '#D97706', fontSize: 20 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#92400E' }}>
                  Generate Custom Sub-Pieces Matrix
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: '#78350F', mt: 0.5 }}>
                Configure individual cut dimensions and serial numbers. The system validates total area against the original slab.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button size="small" onClick={() => { setCutPiecesOption(null); setPiecesData([]); }} sx={{ color: '#78350F', fontWeight: 700, textTransform: 'none' }}>
                Close Generator
              </Button>
            </Box>
          </Box>

          {isCompact ? (
            <Stack spacing={1.5} sx={{ mb: 3 }}>
              {piecesData.map((p, idx) => (
                <Card key={idx} elevation={0} sx={{ p: 1.75, borderRadius: 3, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25, gap: 1 }}>
                    <Chip
                      label={`${calculateAreaFromSize(`${p.l}L x ${p.w}W`, p.unit || effectiveDimUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit })} Sq.Ft`}
                      size="small"
                      sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', fontWeight: 800, fontSize: '0.72rem' }}
                    />
                    <IconButton size="small" onClick={() => handleRemovePiece(idx)} aria-label="Remove Piece" sx={{ color: '#DC2626', bgcolor: '#FEF2F2', width: 32, height: 32 }}>
                      <DeleteIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                  <Grid container spacing={1.25}>
                    <Grid size={{ xs: 8 }}>
                      <TextField
                        size="small"
                        label="Piece Name"
                        value={p.baseName !== undefined ? p.baseName : (p.name ? p.name.substring(0, p.name.lastIndexOf('.')) || p.name : slab.name)}
                        onChange={(e) => {
                          const newBase = e.target.value;
                          handlePieceChange(idx, 'baseName', newBase);
                          handlePieceChange(idx, 'name', `${newBase}.${p.pieceNumber}`);
                        }}
                        fullWidth
                      />
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <TextField
                        size="small"
                        label="Serial #"
                        type="text"
                        value={p.pieceNumber !== undefined ? p.pieceNumber : ''}
                        onChange={(e) => {
                          const newNum = e.target.value;
                          handlePieceChange(idx, 'pieceNumber', newNum);
                          const base = p.baseName !== undefined ? p.baseName : (p.name ? p.name.substring(0, p.name.lastIndexOf('.')) || p.name : slab.name);
                          handlePieceChange(idx, 'name', `${base}.${newNum}`);
                        }}
                        fullWidth
                      />
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Unit</InputLabel>
                        <Select
                          label="Unit"
                          value={(() => {
                            const rawU = String(p.unit || effectiveDimUnit || 'inch').toLowerCase();
                            if (rawU === 'sq_ft' || rawU === 'sqft') return 'sq_ft';
                            if (rawU === 'feet' || rawU === 'ft') return 'feet';
                            if (rawU === 'mm') return 'mm';
                            return 'inch';
                          })()}
                          onChange={(e) => handlePieceChange(idx, 'unit', e.target.value)}
                        >
                          <MenuItem value="inch">Inches</MenuItem>
                          <MenuItem value="feet">Feet</MenuItem>
                          <MenuItem value="sq_ft">Sq.Ft</MenuItem>
                          <MenuItem value="mm">MM</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <TextField size="small" label="Thickness (MM)" type="number" fullWidth value={p.t === 0 ? '' : p.t} onChange={(e) => handlePieceChange(idx, 't', Number(e.target.value))} />
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <TextField size="small" label="Length (L)" type="number" fullWidth value={p.l === 0 ? '' : p.l} onChange={(e) => handlePieceChange(idx, 'l', Number(e.target.value))} />
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <TextField size="small" label="Width (W)" type="number" fullWidth value={p.w === 0 ? '' : p.w} onChange={(e) => handlePieceChange(idx, 'w', Number(e.target.value))} />
                    </Grid>
                  </Grid>
                </Card>
              ))}
            </Stack>
          ) : (
          <Paper elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 3, overflow: 'hidden', mb: 3 }}>
            <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 820 }}>
              <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, width: '25%' }}>Piece Name</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, width: '12%' }}>Serial No</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Unit</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Length (L)</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Width (W)</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Thickness (MM)</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Area (Sq.Ft)</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }} align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {piecesData.map((p, idx) => (
                  <TableRow key={idx} sx={{ bgcolor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA' }}>
                    <TableCell sx={{ py: 1.25 }}>
                      <TextField 
                        size="small" 
                        value={p.baseName !== undefined ? p.baseName : (p.name ? p.name.substring(0, p.name.lastIndexOf('.')) || p.name : slab.name)}
                        onChange={(e) => {
                          const newBase = e.target.value;
                          handlePieceChange(idx, 'baseName', newBase);
                          handlePieceChange(idx, 'name', `${newBase}.${p.pieceNumber}`);
                        }}
                        fullWidth
                        placeholder="Piece Name"
                        slotProps={{ input: { sx: { borderRadius: 1.5, bgcolor: '#FFFFFF' } } }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <TextField 
                        size="small" 
                        type="text" 
                        value={p.pieceNumber !== undefined ? p.pieceNumber : ''}
                        onChange={(e) => {
                          const newNum = e.target.value;
                          handlePieceChange(idx, 'pieceNumber', newNum);
                          const base = p.baseName !== undefined ? p.baseName : (p.name ? p.name.substring(0, p.name.lastIndexOf('.')) || p.name : slab.name);
                          handlePieceChange(idx, 'name', `${base}.${newNum}`);
                        }}
                        sx={{ width: 85 }}
                        placeholder="e.g. 1"
                        slotProps={{ input: { sx: { borderRadius: 1.5, bgcolor: '#FFFFFF' } } }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <Select
                        size="small"
                        value={(() => {
                          const rawU = String(p.unit || effectiveDimUnit || 'inch').toLowerCase();
                          if (rawU === 'sq_ft' || rawU === 'sqft') return 'sq_ft';
                          if (rawU === 'feet' || rawU === 'ft') return 'feet';
                          if (rawU === 'mm') return 'mm';
                          return 'inch';
                        })()}
                        onChange={(e) => handlePieceChange(idx, 'unit', e.target.value)}
                        sx={{ bgcolor: '#FFF', height: 36, minWidth: 90, '& .MuiSelect-select': { py: 0.5, fontSize: '0.8rem', fontWeight: 700 } }}
                      >
                        <MenuItem value="inch">Inches</MenuItem>
                        <MenuItem value="feet">Feet</MenuItem>
                        <MenuItem value="sq_ft">Sq.Ft</MenuItem>
                        <MenuItem value="mm">MM</MenuItem>
                      </Select>
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <TextField 
                        size="small" type="number" 
                        value={p.l === 0 ? '' : p.l}
                        onChange={(e) => handlePieceChange(idx, 'l', Number(e.target.value))}
                        slotProps={{ input: { sx: { borderRadius: 1.5, bgcolor: '#FFFFFF' } } }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <TextField 
                        size="small" type="number" 
                        value={p.w === 0 ? '' : p.w}
                        onChange={(e) => handlePieceChange(idx, 'w', Number(e.target.value))}
                        slotProps={{ input: { sx: { borderRadius: 1.5, bgcolor: '#FFFFFF' } } }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <TextField 
                        size="small" type="number" 
                        value={p.t === 0 ? '' : p.t}
                        onChange={(e) => handlePieceChange(idx, 't', Number(e.target.value))}
                        slotProps={{ input: { sx: { borderRadius: 1.5, bgcolor: '#FFFFFF' } } }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <Chip 
                        label={`${calculateAreaFromSize(`${p.l}L x ${p.w}W`, p.unit || effectiveDimUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit })} Sq.Ft`} 
                        size="small" 
                        sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', fontWeight: 800, fontSize: '0.72rem' }} 
                      />
                    </TableCell>
                    <TableCell align="center" sx={{ py: 1.25 }}>
                      <IconButton size="small" onClick={() => handleRemovePiece(idx)} sx={{ color: '#DC2626', '&:hover': { bgcolor: '#FEE2E2' } }}>
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </TableContainer>
          </Paper>
          )}

          {/* Matrix Actions Toolbar */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button 
                variant="outlined" 
                startIcon={<AddIcon />}
                onClick={() => {
                  const existingPieces = nonDefaultExistingPieces;
                  let maxNum = 0;
                  if (existingPieces.length > 0) {
                    maxNum = Math.max(...existingPieces.map((p: any) => p.pieceNumber || 0));
                  }
                  let lastPieceNum = parseInt(piecesData[piecesData.length - 1]?.pieceNumber as any);
                  if (isNaN(lastPieceNum)) lastPieceNum = maxNum;
                  
                  const nextNum = lastPieceNum + 1;
                  const lastUnit = piecesData.length > 0 ? piecesData[piecesData.length - 1].unit : effectiveDimUnit;
                  setPiecesData([...piecesData, { 
                    pieceNumber: nextNum,
                    baseName: slab.name,
                    name: `${slab.name}.${nextNum}`,
                    l: 0, w: 0, t: 0, unit: lastUnit
                  }]);
                }}
                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, borderColor: '#CBD5E1', color: '#1E293B', bgcolor: '#FFFFFF' }}
              >
                + Add 1 Piece
              </Button>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: { xs: 0, sm: 2 }, borderLeft: { xs: 'none', sm: '1px solid #E2E8F0' }, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700 }}>Bulk Quantity:</Typography>
                <TextField 
                  size="small" 
                  type="number" 
                  placeholder="Qty" 
                  id="bulk-add-qty"
                  sx={{ width: 70, bgcolor: '#FFFFFF', '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }}
                />
                <Button 
                  variant="contained" 
                  size="small"
                  onClick={() => {
                    const qtyInput = document.getElementById('bulk-add-qty') as HTMLInputElement;
                    const count = parseInt(qtyInput?.value || '0');
                    if (count > 0) {
                      const existingPieces = nonDefaultExistingPieces;
                      let maxNum = 0;
                      if (existingPieces.length > 0) {
                        maxNum = Math.max(...existingPieces.map((p: any) => p.pieceNumber || 0));
                      }
                      let lastPieceNum = parseInt(piecesData[piecesData.length - 1]?.pieceNumber as any);
                      if (isNaN(lastPieceNum)) lastPieceNum = maxNum;
                      
                      const lastUnit = piecesData.length > 0 ? piecesData[piecesData.length - 1].unit : effectiveDimUnit;
                      const newPieces = Array.from({ length: count }).map((_, idx) => {
                        const nextNum = lastPieceNum + idx + 1;
                        return {
                          pieceNumber: nextNum,
                          baseName: slab.name,
                          name: `${slab.name}.${nextNum}`,
                          l: 0, w: 0, t: 0, unit: lastUnit
                        };
                      });
                      setPiecesData([...piecesData, ...newPieces]);
                      qtyInput.value = '';
                    }
                  }}
                  sx={{ borderRadius: 1.5, bgcolor: '#1E293B', color: '#FFFFFF', fontWeight: 700, textTransform: 'none' }}
                >
                  Generate
                </Button>
              </Box>

              <Button 
                variant="outlined" 
                startIcon={<ContentCopyRoundedIcon />}
                onClick={() => {
                  if (piecesData.length > 1) {
                    const firstPiece = piecesData[0];
                    const newData = piecesData.map((p, i) => i === 0 ? p : { ...p, l: firstPiece.l, w: firstPiece.w, t: firstPiece.t, unit: firstPiece.unit });
                    setPiecesData(newData);
                  }
                }}
                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, borderColor: '#CBD5E1', color: '#1E293B', bgcolor: '#FFFFFF' }}
              >
                Copy Row 1 Size to All
              </Button>
            </Box>

            <Button 
              variant="contained" 
              onClick={handleSavePieces} 
              disabled={isSaving || piecesData.length === 0 || isMatrixOverLimit}
              sx={{ 
                width: { xs: '100%', sm: 'auto' },
                borderRadius: 2.5, 
                bgcolor: isMatrixOverLimit ? '#94A3B8' : '#059669', 
                color: '#FFFFFF', 
                fontWeight: 800, 
                textTransform: 'none',
                px: 3.5,
                boxShadow: isMatrixOverLimit ? 'none' : '0 4px 14px rgba(5, 150, 105, 0.25)',
                '&:hover': { bgcolor: isMatrixOverLimit ? '#94A3B8' : '#047857' }
              }}
            >
              {isSaving ? 'Saving...' : 'Save Pieces to Table'}
            </Button>
          </Box>

          {/* Main Stone Limit & Area Tracker Banner */}
          {slabAreaLimit > 0 && (
            <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid #FDE68A', display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#78350F', fontSize: '0.8rem' }}>
                  Main Stone Limit: <strong>{slabAreaLimit.toFixed(2)} Sq.Ft</strong>
                  {existingCustomPiecesArea > 0 && (
                    <> &nbsp;|&nbsp; Existing Pieces: <strong>{existingCustomPiecesArea.toFixed(2)} Sq.Ft</strong></>
                  )}
                  &nbsp;|&nbsp; Remaining Available: <strong>{remainingMatrixLimit.toFixed(2)} Sq.Ft</strong>
                </Typography>
                <Chip
                  size="small"
                  label={`New Pieces Total: ${matrixNewArea.toFixed(2)} Sq.Ft (Combined: ${totalMatrixPlannedArea.toFixed(2)} / ${slabAreaLimit.toFixed(2)} Sq.Ft)`}
                  sx={{
                    bgcolor: isMatrixOverLimit ? '#FEF2F2' : '#ECFDF5',
                    color: isMatrixOverLimit ? '#DC2626' : '#059669',
                    border: isMatrixOverLimit ? '1px solid #FCA5A5' : '1px solid #A7F3D0',
                    fontWeight: 800
                  }}
                />
              </Box>
              {isMatrixOverLimit && (
                <Box sx={{ p: 1.5, bgcolor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 2 }}>
                  <Typography variant="caption" sx={{ color: '#DC2626', fontWeight: 800, display: 'block', fontSize: '0.8rem' }}>
                    ⚠️ Size Exceeds Main Stone Limit! Total pieces area ({totalMatrixPlannedArea.toFixed(2)} Sq.Ft) cannot be greater than main stone area ({slabAreaLimit.toFixed(2)} Sq.Ft). Please reduce dimensions before saving.
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Paper>
      )}

      {/* MAIN TRACKING TABLE PAPER */}
      <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)' }}>
        {/* Table Header Bar */}
        <Box sx={{ p: { xs: 1.5, sm: 2.5 }, px: { xs: 2, sm: 3 }, bgcolor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', fontSize: '1.1rem' }}>
              {stageFormatted} Tracking Table
            </Typography>
            <Chip 
              label={`${totalPieces} Tracked Items`} 
              size="small" 
              sx={{ bgcolor: '#FFFFFF', border: '1px solid #CBD5E1', color: '#475569', fontWeight: 700, fontSize: '0.72rem' }} 
            />
          </Box>

          <TextField 
            size="small" 
            placeholder="Search piece, machine, or size..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#94A3B8', fontSize: 18 }} />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2, bgcolor: '#FFFFFF', fontSize: '0.85rem' }
              }
            }}
            sx={{ width: { xs: '100%', sm: 280 } }}
          />
        </Box>

        {/* Packing & Dispatch: Log-based table / mobile cards */}
        {(stageFormatted === 'Packing' || stageFormatted === 'Dispatch') ? (() => {
          let displayLogs: any[] = [];
          if (stageFormatted === 'Dispatch') {
            const packedLogs = productionLogs?.filter((l: any) =>
              (l.stage === 'Packing' || l.stage === 'Packing Work') &&
              (l.approvalStatus === 'approved' || l.approvalStatus === 'completed') &&
              (l.slabId === slab?.id || l.productName === slab?.name || l.productId === slab?.id)
            ) || [];
            const dispatchLogs = productionLogs?.filter((l: any) =>
              (l.stage === 'Dispatch' || l.stage === 'Dispatch Work') &&
              (l.approvalStatus === 'approved' || l.approvalStatus === 'completed')
            ) || [];
            const matchedDispatchIds = new Set<string>();
            const packedDisplay = packedLogs.map((pLog: any) => {
              const dLog = dispatchLogs.find((d: any) => {
                if (Array.isArray(pLog.pieceIds) && pLog.pieceIds.length > 0 && Array.isArray(d.pieceIds) && d.pieceIds.length > 0) {
                  return pLog.pieceIds.some((id: string) => d.pieceIds.includes(id));
                }
                if (d.boxCode && pLog.boxCode && d.boxCode.includes(pLog.boxCode)) return true;
                if (!d.boxCode && !pLog.boxCode) {
                  if (d.productId && pLog.productId && d.productId === pLog.productId) return true;
                }
                return false;
              });
              if (dLog) matchedDispatchIds.add(dLog.id);
              return {
                id: pLog.id,
                workerName: dLog?.workerName || dLog?.worker?.name || pLog.workerName || pLog.worker?.name,
                vendorName: dLog?.vendorName || pLog.vendorName,
                isDispatched: !!dLog,
                dispatchLogId: dLog?.id,
                createdAt: dLog ? dLog.createdAt : pLog.createdAt,
                boxCode: pLog.boxCode,
                vehicleNumber: dLog ? dLog.vehicleNumber : null,
                quantityProduced: pLog.quantityProduced,
                photo: dLog ? (dLog.startPhotos?.machine || dLog.startPhotos?.unit || dLog.startPhotos?.software || dLog.startPhotos?.endPhoto) : null,
                logToDelete: dLog?.id || pLog.id
              };
            });
            const directLogs = dispatchLogs.filter((dLog: any) => {
              if (matchedDispatchIds.has(dLog.id)) return false;
              return dLog.slabId === slab?.id || dLog.productName === slab?.name || dLog.productId === slab?.id || (dLog.pieceIds && dLog.pieceIds.some((pid: string) => slab.pieces?.some((p: any) => p.id === pid)));
            }).map((dLog: any) => ({
              id: dLog.id,
              workerName: dLog.workerName || dLog.worker?.name,
              vendorName: dLog.vendorName,
              isDispatched: true,
              dispatchLogId: dLog.id,
              createdAt: dLog.createdAt,
              boxCode: dLog.boxCode || 'DIRECT DISPATCH|DIRECT|-',
              vehicleNumber: dLog.vehicleNumber || '-',
              quantityProduced: dLog.quantityProduced,
              photo: dLog.startPhotos?.machine || dLog.startPhotos?.unit || dLog.startPhotos?.software || dLog.startPhotos?.endPhoto,
              logToDelete: dLog.id
            }));
            displayLogs = [...packedDisplay, ...directLogs];
          } else {
            displayLogs = productionLogs?.filter((l: any) =>
              (l.stage === stageFormatted || l.stage === `${stageFormatted} Work` || l.stage?.startsWith(stageFormatted)) &&
              (l.approvalStatus === 'approved' || l.approvalStatus === 'completed') &&
              (l.slabId === slab?.id || l.productName === slab?.name || l.productId === slab?.id || (l.pieceIds && l.pieceIds.some((pid: string) => slab.pieces?.some((p: any) => p.id === pid))))
            ) || [];
            if (displayLogs.length === 0 && stageFormatted === 'Packing') {
              displayLogs = productionLogs?.filter((l: any) =>
                (l.stage === 'Dispatch' || l.stage === 'Dispatch Work') &&
                (l.approvalStatus === 'approved' || l.approvalStatus === 'completed') &&
                (l.slabId === slab?.id || l.productName === slab?.name || l.productId === slab?.id || (l.pieceIds && l.pieceIds.some((pid: string) => slab.pieces?.some((p: any) => p.id === pid))))
              ) || [];
            }
          }

          if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            displayLogs = displayLogs.filter((l: any) =>
              String(l.boxCode || '').toLowerCase().includes(q) ||
              String(l.vehicleNumber || '').toLowerCase().includes(q)
            );
          }

          if (isCompact) {
            if (displayLogs.length === 0) {
              return (
                <Box sx={{ py: 5, px: 2, textAlign: 'center', color: '#94A3B8' }}>
                  <Inventory2RoundedIcon sx={{ fontSize: 40, color: '#CBD5E1', mb: 1, display: 'block', mx: 'auto' }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B' }}>
                    {searchQuery ? 'No matching logs found' : 'No stage entries recorded yet.'}
                  </Typography>
                </Box>
              );
            }
            return (
              <Stack spacing={1.5} sx={{ p: 1.5 }}>
                {displayLogs.map((log: any) => {
                  const logDate = new Date(log.createdAt);
                  const formattedDate = `${logDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })} | ${logDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
                  const photo = stageFormatted === 'Dispatch' ? log.photo : (log.startPhotos?.machine || log.startPhotos?.unit || log.startPhotos?.software || log.startPhotos?.endPhoto);
                  const isDirect = log.boxCode?.toUpperCase().includes('DIRECT DISPATCH') || (stageFormatted === 'Dispatch' && !log.boxCode);
                  const boxPart0 = isDirect ? 'DIRECT DISPATCH' : (log.boxCode?.split('|')[0] || '-');
                  const boxPart1 = isDirect ? '-' : (log.boxCode?.split('|')[1] || '-');
                  const boxPart2 = isDirect ? '-' : (log.boxCode?.split('|')[2] || '-');
                  const logger = log.worker?.name || log.operator?.name || log.workerName || log.vendorName || currentUser?.name || 'Admin User';
                  return (
                    <Card key={log.id} elevation={0} sx={{ p: 1.75, borderRadius: 3, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF', opacity: stageFormatted === 'Dispatch' && !log.isDispatched ? 0.75 : 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                            <Chip label={boxPart0} size="small" sx={{ fontWeight: 800, bgcolor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', height: 22 }} />
                            <Chip label={`${log.quantityProduced || log.pieceIds?.length || 0} Pieces`} size="small" sx={{ fontWeight: 700, bgcolor: '#EFF6FF', color: '#1D4ED8', border: '1px solid #DBEAFE', height: 22 }} />
                          </Box>
                          <Typography variant="caption" sx={{ display: 'block', color: '#64748B', fontWeight: 600, mt: 0.5 }}>
                            {stageFormatted === 'Dispatch' && !log.isDispatched ? 'Pending Dispatch' : formattedDate} • {logger}
                          </Typography>
                        </Box>
                        {!(stageFormatted === 'Dispatch' && !log.isDispatched) && (
                          <IconButton
                            size="small"
                            onClick={async () => {
                              if (window.confirm('Are you sure you want to delete this log entry?')) {
                                try {
                                  const idToDelete = stageFormatted === 'Dispatch' ? log.logToDelete : log.id;
                                  await deleteProductionLog(idToDelete).unwrap();
                                  refetchProductionLogs();
                                  refetchSlabs();
                                } catch (err) {
                                  console.error(err);
                                }
                              }
                            }}
                            sx={{ width: 34, height: 34, color: '#DC2626', bgcolor: '#FEF2F2', border: '1px solid #FECACA', flexShrink: 0 }}
                          >
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 1.25 }}>
                        <Box>
                          {boxPart1 !== '-' && <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: '#0F172A' }}>Code: {boxPart1}</Typography>}
                          {boxPart2 !== '-' && <Typography variant="caption" sx={{ display: 'block', color: '#64748B' }}>Spec: {boxPart2}</Typography>}
                          {stageFormatted === 'Dispatch' && (
                            <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: log.isDispatched ? '#1D4ED8' : '#D97706' }}>
                              {log.isDispatched ? `Truck: ${log.vehicleNumber || '-'}` : 'Awaiting Truck'}
                            </Typography>
                          )}
                        </Box>
                        {photo && (
                          <Box onClick={() => setPreviewPhotoUrl(photo)} sx={{ width: 48, height: 48, borderRadius: 2, overflow: 'hidden', border: '1px solid #E2E8F0', cursor: 'pointer', flexShrink: 0 }}>
                            <img src={photo} alt="Entry Photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </Box>
                        )}
                      </Box>
                    </Card>
                  );
                })}
              </Stack>
            );
          }

          return (
          <TableContainer sx={{ maxHeight: 600 }}>
            <Table stickyHeader sx={{ minWidth: 1100 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                    Date & Time
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                    Logged By
                  </TableCell>
                  {(stageFormatted === 'Packing' || stageFormatted === 'Dispatch') && (
                    <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                      Box Number
                    </TableCell>
                  )}
                  {(stageFormatted === 'Packing' || stageFormatted === 'Dispatch') && (
                    <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                      Box Code
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                    Pieces Count
                  </TableCell>
                  {(stageFormatted === 'Packing' || stageFormatted === 'Dispatch') && (
                    <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                      Box Spec / Size
                    </TableCell>
                  )}
                  {stageFormatted === 'Dispatch' && (
                    <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                      Vehicle Number
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }}>
                    Photo
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.75, whiteSpace: 'nowrap' }} align="right">
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={stageFormatted === 'Dispatch' ? 9 : 8} align="center" sx={{ py: 6, color: '#94A3B8' }}>
                        <Inventory2RoundedIcon sx={{ fontSize: 40, color: '#CBD5E1', mb: 1, display: 'block', mx: 'auto' }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B' }}>
                          {searchQuery ? 'No matching logs found' : 'No stage entries recorded yet.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : displayLogs.map((log: any, idx: number) => {
                    const logDate = new Date(log.createdAt);
                    const formattedDate = `${logDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })} | ${logDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
                    const photo = stageFormatted === 'Dispatch' ? log.photo : (log.startPhotos?.machine || log.startPhotos?.unit || log.startPhotos?.software || log.startPhotos?.endPhoto);
                    
                    const isDirect = log.boxCode?.toUpperCase().includes('DIRECT DISPATCH') || (stageFormatted === 'Dispatch' && !log.boxCode);
                    const boxPart0 = isDirect ? 'DIRECT DISPATCH' : (log.boxCode?.split('|')[0] || '-');
                    const boxPart1 = isDirect ? '-' : (log.boxCode?.split('|')[1] || '-');
                    const boxPart2 = isDirect ? '-' : (log.boxCode?.split('|')[2] || '-');

                    return (
                      <TableRow key={log.id} sx={{ bgcolor: idx % 2 === 0 ? '#FFFFFF' : '#FBFBFB', '&:hover': { bgcolor: '#F8FAFC' }, opacity: stageFormatted === 'Dispatch' && !log.isDispatched ? 0.7 : 1 }}>
                        <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                            {stageFormatted === 'Dispatch' && !log.isDispatched ? '-' : formattedDate}
                          </Typography>
                        </TableCell>
                        
                        {/* Logged By */}
                        <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                          {(() => {
                            const logger = log.worker?.name || log.operator?.name || log.workerName || log.vendorName || currentUser?.name || 'Admin User';
                            const isVendor = !!(log.vendorName || (logger && !['Admin User', 'Admin', 'Manual'].includes(logger) && log.isVendor));
                            if (isVendor) {
                              return (
                                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, bgcolor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 2, px: 1.5, py: 0.5, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.85rem' }}>
                                    {logger}
                                  </Typography>
                                  <Chip label="Job Work" size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800, bgcolor: '#FFF7ED', color: '#EA580C', border: '1px solid #FFEDD5' }} />
                                </Box>
                              );
                            }
                            return (
                              <Box sx={{ display: 'inline-flex', alignItems: 'center', bgcolor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 2, px: 1.25, py: 0.5, boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
                                <Typography variant="body2" sx={{ fontWeight: 800, color: '#166534', fontSize: '0.82rem' }}>
                                  {logger}
                                </Typography>
                              </Box>
                            );
                          })()}
                        </TableCell>

                        {(stageFormatted === 'Packing' || stageFormatted === 'Dispatch') && (
                          <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                            {isDirect ? (
                              <Chip label="DIRECT DISPATCH" size="small" sx={{ fontWeight: 800, bgcolor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', height: 22 }} />
                            ) : (
                              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, bgcolor: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 1.5, px: 1, py: 0.3 }}>
                                <Typography variant="caption" sx={{ fontWeight: 800, color: '#166534' }}>
                                  {boxPart0}
                                </Typography>
                              </Box>
                            )}
                          </TableCell>
                        )}
                        {(stageFormatted === 'Packing' || stageFormatted === 'Dispatch') && (
                          <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.85rem' }}>
                              {boxPart1}
                            </Typography>
                          </TableCell>
                        )}
                        
                        <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                          <Chip 
                            label={`${log.quantityProduced || log.pieceIds?.length || 0} Pieces`} 
                            size="small" 
                            sx={{ fontWeight: 700, bgcolor: '#EFF6FF', color: '#1D4ED8', border: '1px solid #DBEAFE', height: 22 }} 
                          />
                        </TableCell>
                        
                        {(stageFormatted === 'Packing' || stageFormatted === 'Dispatch') && (
                          <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                            <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.82rem', fontWeight: 500 }}>
                              {boxPart2}
                            </Typography>
                          </TableCell>
                        )}

                        {stageFormatted === 'Dispatch' && (
                          <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                            {log.isDispatched ? (
                              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, bgcolor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: 1.5, px: 1, py: 0.4 }}>
                                <DirectionsCarRoundedIcon sx={{ fontSize: 16, color: '#1D4ED8' }} />
                                <Typography variant="caption" sx={{ fontWeight: 800, color: '#1D4ED8' }}>
                                  {log.vehicleNumber || '-'}
                                </Typography>
                              </Box>
                            ) : (
                              <Chip label="Awaiting Truck" size="small" sx={{ bgcolor: '#FFFBEB', color: '#D97706', fontSize: '0.7rem', height: 20 }} />
                            )}
                          </TableCell>
                        )}
                        
                        <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                          {photo ? (
                            <Box 
                              onClick={() => setPreviewPhotoUrl(photo)} 
                              sx={{ 
                                width: 44, 
                                height: 44, 
                                borderRadius: 2, 
                                overflow: 'hidden', 
                                border: '1px solid #E2E8F0', 
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                                '&:hover': { transform: 'scale(1.08)', borderColor: '#0284C7' } 
                              }}
                            >
                              <img src={photo} alt="Entry Photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </Box>
                          ) : (
                            <Typography variant="caption" sx={{ color: '#CBD5E1' }}>No Photo</Typography>
                          )}
                        </TableCell>
                        
                        <TableCell align="right" sx={{ py: 2, whiteSpace: 'nowrap' }}>
                          {!(stageFormatted === 'Dispatch' && !log.isDispatched) ? (
                            <IconButton 
                              size="small" 
                              onClick={async () => {
                                if (window.confirm('Are you sure you want to delete this log entry?')) {
                                  try {
                                    const idToDelete = stageFormatted === 'Dispatch' ? log.logToDelete : log.id;
                                    await deleteProductionLog(idToDelete).unwrap();
                                    refetchProductionLogs();
                                    refetchSlabs();
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }
                              }}
                              sx={{ color: '#DC2626', bgcolor: '#FEF2F2', border: '1px solid #FECACA', '&:hover': { bgcolor: '#FEE2E2' } }}
                            >
                              <DeleteIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          ) : (
                            <Typography variant="caption" sx={{ color: '#CBD5E1' }}>—</Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>
          );
        })() : isCompact ? (
          renderMobilePieceCards()
        ) : (
          /* Production & Polishing: Piece-based table */
          <TableContainer sx={{ maxHeight: 600 }}>
            <Table stickyHeader sx={{ width: '100%' }}>
              <TableHead>
                <TableRow>
                  {stageFormatted === 'Production' && (
                    <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }}>
                      Workstation
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }}>
                    Piece Name
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }}>
                    {(stageFormatted === 'Polishing' || stageFormatted === 'Bridge Cutting') ? 'Workstation' : 'Used Raw Block'}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }}>
                    Actual Dimensions
                  </TableCell>
                  {stageFormatted === 'Production' && (
                    <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }}>
                      Timing
                    </TableCell>
                  )}
                  {(stageFormatted === 'Polishing' || stageFormatted === 'Bridge Cutting') && (
                    <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }}>
                      Completed Date
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800, bgcolor: '#F8FAFC', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, whiteSpace: 'nowrap' }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {renderTableRows()}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* EDIT TRACKING PIECE DIALOG */}
      <Dialog 
        open={!!editingPiece} 
        onClose={() => setEditingPiece(null)} 
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 }, p: { xs: 0, sm: 1 } } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#1E293B', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Edit Piece Specification</span>
          {isMobile && <IconButton size="small" onClick={() => setEditingPiece(null)}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2.5 }}>
          <TextField 
            label="Product / Piece Name" 
            value={editingPiece?.productName || ''} 
            onChange={e => setEditingPiece({ ...editingPiece, productName: e.target.value })} 
            fullWidth 
            slotProps={{ input: { sx: { borderRadius: 2 } } }}
          />

          <Grid container spacing={1.5}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Unit</InputLabel>
                <Select
                  label="Unit"
                  value={editPieceDims.unit || 'inch'}
                  onChange={(e) => setEditPieceDims({ ...editPieceDims, unit: e.target.value })}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="inch">Inches</MenuItem>
                  <MenuItem value="feet">Feet</MenuItem>
                  <MenuItem value="sq_ft">Sq.Ft</MenuItem>
                  <MenuItem value="mm">MM</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField 
                label="Length (L)" 
                size="small"
                value={editPieceDims.length} 
                onChange={e => setEditPieceDims({ ...editPieceDims, length: e.target.value })} 
                fullWidth 
                slotProps={{ input: { sx: { borderRadius: 2 } } }}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField 
                label="Width (W)" 
                size="small"
                value={editPieceDims.width} 
                onChange={e => setEditPieceDims({ ...editPieceDims, width: e.target.value })} 
                fullWidth 
                slotProps={{ input: { sx: { borderRadius: 2 } } }}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField 
                label="Thickness (MM)" 
                size="small"
                value={editPieceDims.thickness} 
                onChange={e => setEditPieceDims({ ...editPieceDims, thickness: e.target.value })} 
                fullWidth 
                slotProps={{ input: { sx: { borderRadius: 2 } } }}
              />
            </Grid>
          </Grid>

          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={editPieceDims.status === 'completed' ? 'completed' : 'pending'}
              onChange={(e) => setEditPieceDims({ ...editPieceDims, status: e.target.value, endTime: formatDateTimeLocal(new Date()) })}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value="pending">Not Started</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </Select>
          </FormControl>

          {editPieceDims.status === 'completed' && (
            <Box sx={{ p: 2, bgcolor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#166534', fontSize: '0.84rem' }}>
                ✓ Workstation & Completion Details
              </Typography>

              <Grid container spacing={1.5}>
                {/* Machine Dropdown */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Machine Name</InputLabel>
                    <Select
                      label="Machine Name"
                      value={editPieceDims.machineId || ''}
                      onChange={(e) => setEditPieceDims({ ...editPieceDims, machineId: e.target.value })}
                      sx={{ borderRadius: 2, bgcolor: '#FFFFFF' }}
                    >
                      <MenuItem value="">
                        <em>-- Manual / None --</em>
                      </MenuItem>
                      {machines.map((m: any) => (
                        <MenuItem key={m.id || m._id} value={m.id || m._id}>
                          {m.name} ({m.type || 'Machine'})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Machine ON Date & Time */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Machine ON Date & Time"
                    type="datetime-local"
                    size="small"
                    fullWidth
                    value={editPieceDims.startTime || ''}
                    onChange={(e) => setEditPieceDims({ ...editPieceDims, startTime: e.target.value })}
                    sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                    slotProps={{ inputLabel: { shrink: true }, input: { sx: { borderRadius: 2 } } }}
                  />
                </Grid>

                {/* Machine OFF Date & Time (only when completed) */}
                {editPieceDims.status === 'completed' && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Approval / OFF Time (Current)"
                      type="datetime-local"
                      size="small"
                      fullWidth
                      disabled
                      value={formatDateTimeLocal(new Date())}
                      sx={{ bgcolor: '#F8FAFC', borderRadius: 2 }}
                      slotProps={{ inputLabel: { shrink: true }, input: { sx: { borderRadius: 2 } } }}
                    />
                  </Grid>
                )}

                {/* Remarks */}
                <Grid size={{ xs: 12, sm: editPieceDims.status === 'completed' ? 6 : 12 }}>
                  <TextField
                    label="Remarks / Notes (Optional)"
                    size="small"
                    fullWidth
                    value={editPieceDims.remarks || ''}
                    onChange={(e) => setEditPieceDims({ ...editPieceDims, remarks: e.target.value })}
                    sx={{ bgcolor: '#FFFFFF', borderRadius: 2 }}
                    slotProps={{ input: { sx: { borderRadius: 2 } } }}
                  />
                </Grid>
              </Grid>

              {/* Photo Upload */}
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', display: 'block', mb: 0.75 }}>
                  Completion Photo (Optional Proof)
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={isCameraCapturing ? <CircularProgress size={16} /> : <CameraAltIcon />}
                    onClick={() => startCamera(cameraFacing)}
                    disabled={isUploadingPhoto || isCameraCapturing}
                    sx={{
                      borderColor: '#CBD5E1',
                      color: '#334155',
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 2,
                      bgcolor: '#FFFFFF',
                      '&:hover': { bgcolor: '#F0F9FF', borderColor: '#0284C7' }
                    }}
                  >
                    Take Photo (Camera)
                  </Button>

                  <Button
                    component="label"
                    variant="outlined"
                    size="small"
                    startIcon={<CloudUploadIcon />}
                    sx={{
                      borderColor: '#CBD5E1',
                      color: '#334155',
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 2,
                      bgcolor: '#FFFFFF'
                    }}
                  >
                    Choose from Gallery
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handlePiecePhotoUpload}
                    />
                  </Button>

                  {isUploadingPhoto && (
                    <CircularProgress size={20} sx={{ color: '#059669' }} />
                  )}

                  {editPieceDims.photoUrl && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 0.5, bgcolor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 2 }}>
                      <Box
                        component="img"
                        src={editPieceDims.photoUrl}
                        alt="Proof"
                        sx={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 1.5 }}
                      />
                      <Typography variant="caption" sx={{ color: '#059669', fontWeight: 700 }}>
                        Photo Attached
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => setEditPieceDims({ ...editPieceDims, photoUrl: '' })}
                        sx={{ color: '#EF4444', p: 0.25 }}
                      >
                        <CloseIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          )}

          {(() => {
            const lVal = parseFloat(editPieceDims.length) || 0;
            const wVal = parseFloat(editPieceDims.width) || 0;
            if (lVal <= 0 || wVal <= 0) return null;
            const calcArea = editPieceDims.unit === 'feet' || editPieceDims.unit === 'sq_ft'
              ? lVal * wVal
              : editPieceDims.unit === 'mm'
              ? (lVal * wVal) / 92903.04
              : (lVal * wVal) / 144;
            const slabAreaLimit = calculateAreaFromSize(slab?.size, rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
            const otherPiecesSum = (slab?.pieces || [])
              .filter((p: any) => p.id !== editingPiece?.id && !String(p.productName || '').includes('(Full Slab)'))
              .reduce((sum: number, p: any) => sum + calculateAreaFromSize(p.size, (p as any).unit || rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit }), 0);
            const isOverLimit = slabAreaLimit > 0 && (otherPiecesSum + calcArea) > (slabAreaLimit + 0.02);

            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  {slabAreaLimit > 0 && (
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B' }}>
                      Main Stone Limit: <strong>{slabAreaLimit.toFixed(2)} Sq.Ft</strong> (Remaining: <strong>{Math.max(0, slabAreaLimit - otherPiecesSum).toFixed(2)} Sq.Ft</strong>)
                    </Typography>
                  )}
                  <Chip
                    size="small"
                    label={`Calculated Area: ${calcArea.toFixed(2)} Sq.Ft`}
                    sx={{
                      bgcolor: isOverLimit ? '#FEF2F2' : '#FFF4E5',
                      color: isOverLimit ? '#DC2626' : '#B38B36',
                      border: isOverLimit ? '1px solid #FCA5A5' : 'none',
                      fontWeight: 800
                    }}
                  />
                </Box>
                {isOverLimit && (
                  <Box sx={{ p: 1.25, bgcolor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 2 }}>
                    <Typography variant="caption" sx={{ color: '#DC2626', fontWeight: 800, display: 'block' }}>
                      ⚠️ Size Exceeds Main Stone! Total pieces area ({(otherPiecesSum + calcArea).toFixed(2)} Sq.Ft) cannot be greater than main stone area ({slabAreaLimit.toFixed(2)} Sq.Ft).
                    </Typography>
                  </Box>
                )}
              </Box>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1.5, flexWrap: 'wrap' }}>
          <Button onClick={() => setEditingPiece(null)} sx={{ color: '#64748B', fontWeight: 700, textTransform: 'none', width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
          {(() => {
            const lVal = parseFloat(editPieceDims.length) || 0;
            const wVal = parseFloat(editPieceDims.width) || 0;
            const calcArea = editPieceDims.unit === 'feet' || editPieceDims.unit === 'sq_ft'
              ? lVal * wVal
              : editPieceDims.unit === 'mm'
              ? (lVal * wVal) / 92903.04
              : (lVal * wVal) / 144;
            const slabAreaLimit = calculateAreaFromSize(slab?.size, rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit });
            const otherPiecesSum = (slab?.pieces || [])
              .filter((p: any) => p.id !== editingPiece?.id && !String(p.productName || '').includes('(Full Slab)'))
              .reduce((sum: number, p: any) => sum + calculateAreaFromSize(p.size, (p as any).unit || rawUnit, { ...matchedProduct, dimensionUnit: effectiveDimUnit }), 0);
            const isOverLimit = slabAreaLimit > 0 && lVal > 0 && wVal > 0 && (otherPiecesSum + calcArea) > (slabAreaLimit + 0.02);

            return (
              <Button 
                variant="contained" 
                disabled={isOverLimit}
                onClick={handleEditPieceSave}
                sx={{ 
                  width: { xs: '100%', sm: 'auto' },
                  borderRadius: 2, 
                  bgcolor: '#1E293B', 
                  color: '#FFFFFF', 
                  fontWeight: 800, 
                  textTransform: 'none',
                  px: 3,
                  '&:hover': { bgcolor: '#0F172A' }
                }}
              >
                Save Changes
              </Button>
            );
          })()}
        </DialogActions>
      </Dialog>

      {/* Live Camera Viewfinder Dialog */}
      <Dialog
        open={isCameraOpen}
        onClose={stopCamera}
        maxWidth="xs"
        fullWidth
        fullScreen={isMobile}
        slotProps={{
          paper: {
            sx: {
              bgcolor: '#0B1120',
              borderRadius: { xs: 0, sm: 4 },
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }
          }
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#0B1120' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CameraAltIcon sx={{ color: '#10B981', fontSize: 22 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: '1rem' }}>
              Live Camera
            </Typography>
          </Box>
          <IconButton size="small" onClick={stopCamera} sx={{ color: '#94A3B8', '&:hover': { color: '#FFFFFF' } }}>
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: '#0B1120' }}>
          <Box
            sx={{
              width: '100%',
              aspectRatio: '4/3',
              bgcolor: '#000000',
              borderRadius: 3,
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid rgba(255,255,255,0.1)'
            }}
          >
            <video
              ref={cameraVideoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <canvas ref={cameraCanvasRef} style={{ display: 'none' }} />
          </Box>
        </DialogContent>

        <DialogActions disableSpacing sx={{ p: 2, px: 2.5, bgcolor: '#0B1120', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Button
            size="small"
            onClick={() => startCamera(cameraFacing === 'environment' ? 'user' : 'environment')}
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
              onClick={capturePhoto}
              startIcon={isCameraCapturing ? <CircularProgress size={16} color="inherit" /> : <CameraAltIcon />}
              sx={{
                bgcolor: '#059669',
                color: '#FFFFFF',
                fontWeight: 800,
                textTransform: 'none',
                '&:hover': { bgcolor: '#047857' }
              }}
            >
              {isCameraCapturing ? 'Saving...' : 'Snap Photo'}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

            

      {/* VIEW PIECE TIMELINE & HISTORY DIALOG */}
      <Dialog 
        open={!!viewPiece} 
        onClose={() => setViewPiece(null)} 
        maxWidth="lg" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 4 }, p: { xs: 0, sm: 1 } } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, fontSize: { xs: '1rem', sm: '1.2rem' }, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <VisibilityIcon sx={{ color: '#0284C7', flexShrink: 0 }} /> 
            <Typography component="span" sx={{ fontWeight: 800, fontSize: { xs: '1rem', sm: '1.2rem' }, wordBreak: 'break-word' }}>
              Timeline & Audit Trail: {viewPiece?.productName || viewPiece?.pieceNumber}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              startIcon={<EditIcon sx={{ fontSize: 16 }} />}
              onClick={() => {
                const pToEdit = viewPiece;
                setViewPiece(null);
                handleOpenEditPiece(pToEdit);
              }}
              sx={{
                borderRadius: 2,
                bgcolor: '#B38B36',
                color: '#FFFFFF',
                fontWeight: 700,
                textTransform: 'none',
                px: 2,
                boxShadow: '0 2px 8px rgba(179, 139, 54, 0.25)',
                '&:hover': { bgcolor: '#96722B' }
              }}
            >
              Edit Piece Details
            </Button>
            {isMobile && <IconButton size="small" onClick={() => setViewPiece(null)}><CloseIcon /></IconButton>}
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ p: { xs: 2, sm: 3.5 }, bgcolor: '#FAFAFA' }}>
          {(() => {
            const normViewStage = (stageFormatted || 'Production').toLowerCase();
            const pieceProductionLogs = (productionLogs || []).filter((l: any) =>
              (l.pieceIds?.includes(viewPiece?.id) || (!l.pieceIds?.length && (l.slabId === viewPiece?.id || l.productId === viewPiece?.id))) &&
              String(l.stage || '').toLowerCase().startsWith(normViewStage)
            );
            const pieceDirectLogs = (viewPiece?.logs && Array.isArray(viewPiece.logs))
              ? viewPiece.logs.filter((pl: any) => String(pl.stage || 'Production').toLowerCase().startsWith(normViewStage))
              : [];

            // Build a single consolidated Piece Completion notification for the current stage
            const latestPieceLog = pieceDirectLogs[0] || pieceDirectLogs[pieceDirectLogs.length - 1];
            const latestProdLog = pieceProductionLogs[pieceProductionLogs.length - 1] || pieceProductionLogs[0];
            const latestWithPhoto = pieceDirectLogs.find((pl: any) => pl.endPhotoUrl || pl.startPhotoUrl)
              || pieceProductionLogs.find((l: any) => l.startPhotos?.unit || l.startPhotos?.machine || l.photoUrl);

            let combinedLogs: any[] = [];
            if (latestPieceLog || latestProdLog) {
              const photoUrl = latestPieceLog?.endPhotoUrl ||
                latestPieceLog?.startPhotoUrl ||
                latestWithPhoto?.endPhotoUrl ||
                latestWithPhoto?.startPhotoUrl ||
                latestWithPhoto?.startPhotos?.unit ||
                latestWithPhoto?.startPhotos?.machine ||
                latestWithPhoto?.photoUrl ||
                null;
              const machineIdVal = latestPieceLog?.machineId || latestProdLog?.machineId || null;
              const workerVal = latestPieceLog?.driverName ||
                latestProdLog?.worker?.name ||
                latestProdLog?.worker ||
                latestProdLog?.vendorName ||
                currentUser?.name ||
                'Operator';
              const remarksVal = latestPieceLog?.remarks || latestProdLog?.remarks || null;
              const timeVal = latestPieceLog?.endTime || latestPieceLog?.createdAt || latestProdLog?.createdAt || new Date().toISOString();

              combinedLogs = [{
                id: latestPieceLog?.id || latestProdLog?.id || 'completion_1',
                displayType: 'Piece Completion',
                stage: stageFormatted || 'Production',
                approvalStatus: 'approved',
                machineId: machineIdVal,
                worker: workerVal,
                remarks: remarksVal,
                photoUrl,
                startTime: timeVal,
                createdAt: timeVal
              }];
            }

            if (combinedLogs.length === 0) {
              return (
                <Box sx={{ p: 6, textAlign: 'center' }}>
                  <ScheduleRoundedIcon sx={{ fontSize: 44, color: '#CBD5E1', mb: 1.5, display: 'block', mx: 'auto' }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B' }}>
                    No piece completion record found for this stage yet.
                  </Typography>
                </Box>
              );
            }

            return (
              <Box sx={{ position: 'relative', ml: { xs: 1, sm: 2 }, borderLeft: '2px solid #E2E8F0', pl: { xs: 2.5, sm: 4 }, display: 'flex', flexDirection: 'column', gap: 3, py: 1 }}>
                {combinedLogs.map((log: any, i: number) => (
                  <Box key={i} sx={{ position: 'relative' }}>
                    <Box sx={{ 
                      position: 'absolute', 
                      left: { xs: -29, sm: -41 }, 
                      top: 20, 
                      width: 16, 
                      height: 16, 
                      borderRadius: '50%', 
                      bgcolor: '#0284C7',
                      border: '3px solid #FFFFFF',
                      boxShadow: '0 0 0 2px #BAE6FD'
                    }} />
                    <Paper sx={{ 
                      p: { xs: 2, sm: 3 }, 
                      borderRadius: 3.5, 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                      border: '1px solid #E2E8F0',
                      bgcolor: '#FFFFFF',
                      flexWrap: 'wrap',
                      gap: 2
                    }}>
                      <Box sx={{ flex: 1, minWidth: { xs: 0, sm: 240 } }}>
                         <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 800, display: 'block', mb: 0.75, letterSpacing: '0.5px' }}>
                           {new Date(log.startTime || log.createdAt).toLocaleString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).toUpperCase()}
                         </Typography>
                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                           <Typography variant="h6" sx={{ fontWeight: 800, color: '#0284C7' }}>
                             Piece Completion
                           </Typography>
                           <Chip size="small" label="Approved" sx={{ bgcolor: '#ECFDF5', color: '#059669', fontWeight: 800, fontSize: '0.7rem', height: 22, border: '1px solid #A7F3D0' }} />
                         </Box>
                         <Typography variant="subtitle2" sx={{ color: '#1E293B', fontWeight: 700 }}>
                           {log.stage}
                         </Typography>
                         {(log.machineId || log.machine?.name) && (
                           <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
                             Machine: <strong style={{ color: '#1E293B' }}>{log.machine?.name || machines.find((m: any) => (m.id || m._id) === log.machineId)?.name || 'Machine'}</strong>
                           </Typography>
                         )}
                         <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
                           Worker / Vendor: <strong style={{ color: '#1E293B' }}>{typeof log.worker === 'object' ? log.worker?.name : log.worker || 'Admin'}</strong>
                         </Typography>
                         {log.remarks && (
                           <Typography variant="body2" sx={{ color: '#475569', mt: 1, bgcolor: '#F8FAFC', p: 1, borderRadius: 1.5, border: '1px solid #E2E8F0', fontStyle: 'italic' }}>
                             Remarks: {log.remarks}
                           </Typography>
                         )}
                      </Box>
                      {log.photoUrl && (
                        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
                          <Box onClick={() => setPreviewPhotoUrl(log.photoUrl)} sx={{ cursor: 'pointer', transition: 'all 0.15s', '&:hover': { transform: 'scale(1.05)' }}}>
                             <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: '#059669', mb: 0.5, fontWeight: 700 }}>Piece Photo</Typography>
                             <img src={log.photoUrl} alt="Piece Completion Proof" style={{ width: 95, height: 95, borderRadius: 10, objectFit: 'cover', border: '2px solid #86EFAC', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }} />
                          </Box>
                        </Box>
                      )}
                    </Paper>
                  </Box>
                ))}
              </Box>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ p: 2, px: { xs: 2, sm: 3 }, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Button 
            variant="outlined"
            startIcon={<EditIcon sx={{ fontSize: 16 }} />}
            onClick={() => {
              const pToEdit = viewPiece;
              setViewPiece(null);
              handleOpenEditPiece(pToEdit);
            }}
            sx={{ width: { xs: '100%', sm: 'auto' }, borderRadius: 2, color: '#B38B36', borderColor: '#B38B36', fontWeight: 700, textTransform: 'none' }}
          >
            Edit Piece Details
          </Button>
          <Button onClick={() => setViewPiece(null)} sx={{ width: { xs: '100%', sm: 'auto' }, borderRadius: 2, color: '#1E293B', fontWeight: 700, textTransform: 'none' }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* PHOTO PREVIEW DIALOG */}
      <Dialog 
        open={!!previewPhotoUrl} 
        onClose={() => setPreviewPhotoUrl(null)} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 4 }, overflow: 'hidden' } } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, color: '#1E293B' }}>
          <span>Photo Preview</span>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              component="a"
              href={previewPhotoUrl || ''}
              download="work_order_photo.jpg"
              target="_blank"
              rel="noopener noreferrer"
              title="Download Photo"
              sx={{ color: '#C89F5A', width: 40, height: 40 }}
            >
              <FileDownloadIcon />
            </IconButton>
            <IconButton onClick={() => setPreviewPhotoUrl(null)} sx={{ width: 40, height: 40 }}><CloseIcon /></IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', p: { xs: 1.5, sm: 3 }, bgcolor: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {previewPhotoUrl && (
            <img src={previewPhotoUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: isMobile ? 'calc(100dvh - 88px)' : '70vh', borderRadius: 12, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', objectFit: 'contain' }} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default StageDetails;
