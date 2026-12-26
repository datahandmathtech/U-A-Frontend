import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, Typography, Button, Paper, Stepper, Step, StepLabel, TextField, Divider, Chip, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Avatar, Select, MenuItem, FormControl, InputLabel, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Autocomplete, Snackbar, createFilterOptions, InputAdornment, Grid, LinearProgress, CircularProgress, Tabs, Tab, Collapse, Checkbox, Radio, RadioGroup, FormControlLabel, Card, Tooltip, Menu, ListItemIcon, ListItemText, Stack } from '@mui/material';
import { useResponsive } from '../utils/responsive';
import { formatStageDisplayLabel, getStageColumnMatch } from '../utils/stageLabels';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import CancelIcon from '@mui/icons-material/Cancel';
import RemoveIcon from '@mui/icons-material/Remove';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InfoIcon from '@mui/icons-material/Info';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ImageIcon from '@mui/icons-material/Image';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import AddIcon from '@mui/icons-material/Add';
import SyncIcon from '@mui/icons-material/Sync';
import DownloadIcon from '@mui/icons-material/Download';
import CircleIcon from '@mui/icons-material/Circle';
import FilterListIcon from '@mui/icons-material/FilterList';
import CallRoundedIcon from '@mui/icons-material/CallRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import CalculateRoundedIcon from '@mui/icons-material/CalculateRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import CollectionsRoundedIcon from '@mui/icons-material/CollectionsRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import StraightenRoundedIcon from '@mui/icons-material/StraightenRounded';
import PrecisionManufacturingRoundedIcon from '@mui/icons-material/PrecisionManufacturingRounded';
import BrushRoundedIcon from '@mui/icons-material/BrushRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import SearchIcon from '@mui/icons-material/Search';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded';
const ManualApproval = React.lazy(() => import('./ManualApproval'));
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { 
  useGetProjectByIdQuery, useUpdateProjectMutation, useCreateQuotationMutation, 
  useCreateInvoiceMutation, useUploadFilesMutation, useGetDrawingsQuery, 
  useAddDrawingMutation, useApproveDrawingMutation,
  useGetProjectMaterialsQuery, useReserveProjectMaterialMutation, useDeleteProjectMaterialMutation,
  useGetProjectProductionLogsQuery, useCreateProductionLogMutation, useUpdateProductionLogMutation,
  useGetInventoryQuery, useCreateInventoryMutation, useGetCategoriesQuery, useCreateCategoryMutation, useDeleteCategoryMutation,
  useGetUnitsQuery, useCreateUnitMutation, useDeleteUnitMutation,
  useDeleteDrawingMutation, useUpdateDrawingMutation, useGetMachineLogsQuery, useUpdateQuotationMutation,
  useGetSlabsQuery, useCreateSlabMutation, useUpdateSlabMutation, useDeleteSlabMutation, useBulkUpdateSlabStagesMutation, useBulkDeleteSlabsMutation, useAddPiecesMutation, useBulkCreateSlabsMutation, useSyncSlabsMutation, useReplicateSlabTemplateMutation,
  useGetQuotationTermsQuery, useAddQuotationTermMutation, useQuickRevertPieceMutation,
  useGetMachinesQuery
} from '../store/apiSlice';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import QuickPieceActionDialog from '../components/Production/QuickPieceActionDialog';
import RevertPieceDialog from '../components/Production/RevertPieceDialog';
import ProductChatDrawer from '../components/Production/ProductChatDrawer';
const MaterialPlanningModal = React.lazy(() =>
  import('../components/MaterialPlanningModal').then((m) => ({ default: m.MaterialPlanningModal }))
);
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import { generateReceiptPDF, generateWorkOrderPDF, generateQuotationPDF } from '../utils/pdfGenerator';
import { exportProjectProductionExcel } from '../utils/productionExcelExport';
import TableChartRoundedIcon from '@mui/icons-material/TableChartRounded';

const crmSteps = ['Enquiry Details', 'Reference Image', 'Quotation & Costing', 'Advance Payment'];
const projectSteps = ['Shop Drawing & Approval', 'Production Tracking'];
const steps = [...crmSteps, ...projectSteps];

const STANDARD_TERMS = [
  "Payment terms shall be 50% advance against order confirmation and the remaining 50% before dispatch of the material.",
  "No post-dated cheque shall be applicable.",
  "The quoted prices are net and shall not be subject to deductions towards site maintenance, housekeeping, debris disposal, administration, Methadi charges, or any similar site-related charges. All such charges, wherever applicable, shall be borne directly by the Client.",
  "Since the material is natural stone/marble, natural veins, grains, patches, colour variations, pinholes, mineral marks, resin filling, and other inherent natural characteristics shall be considered acceptable and shall not be treated as manufacturing defects.",
  "The approximate material delivery period shall be 30 days from the date of receipt of advance payment, final approved drawings, and all required confirmations.",
  "Fixing or installation work, wherever included in our scope, shall take approximately 10 to 15 days, subject to site readiness and uninterrupted access. In such cases, all required scaffolding, suitable accommodation/stay for our fixing staff, and the necessary stone adhesive/chemical required for installation shall be arranged and provided by the client at their own cost.",
  "The delivery and installation timelines shall be reasonably extended in the event of force majeure, transport delays, shortage or rejection of raw material, natural-stone selection delays, site unavailability, civil-work delays, or delayed approvals or payments from the Client.",
  "Goods once sold, manufactured, or dispatched shall not be taken back, exchanged, or returned.",
  "No test certificate, warranty certificate, or any other certificate shall be provided unless specifically agreed by us in writing.",
  "Any variation in the approved design, dimensions, quantity, material, finish, carving depth, or site conditions may result in revision of price and delivery timeline.",
  "All payments made toward your order are strictly non-refundable once production has commenced or once raw materials/inventory have been purchased specifically for your project, whichever occurs first.",
  "You may cancel your order for a full or partial refund only if written notice of cancellation is received and confirmed before production has begun and prior to the procurement of any raw materials. Once material acquisition or production has started, no refunds, credits, or chargebacks will be issued under any circumstances.",
  "In the event of a cancellation after raw materials have been purchased, any procured materials, custom tooling, or work-in-progress remain the sole property of the company.",
  "All disputes and transactions shall be subject to Udaipur jurisdiction only.",
  "E. & O.E. — Errors and Omissions Excepted."
];

const SlabRow = ({
  slab,
  index,
  isSelected,
  onToggleSelect,
  onEdit,
  onDelete,
  products,
  productionLogs,
  isPlanningMode,
  activeStageColumns,
  onOpenQuickAction,
  onOpenChat,
  onQuickRevert,
  variant = 'table'
}: {
  slab: any;
  index: number;
  isSelected: boolean;
  onToggleSelect: () => void;
  onEdit: (slab: any) => void;
  onDelete: (id: string) => void;
  products: any[];
  productionLogs: any[];
  isPlanningMode: boolean;
  activeStageColumns?: any[];
  onOpenQuickAction: (slab: any, mode: 'add' | 'edit') => void;
  onOpenChat: (slab: any) => void;
  onQuickRevert: (slab: any) => void;
  variant?: 'table' | 'card';
}) => {
  const navigate = useNavigate();
  const { id: projectId } = useParams();
  const [updateSlab] = useUpdateSlabMutation();
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(menuAnchor);

  const handleOpenMenu = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
  };

  const handleCloseMenu = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMenuAnchor(null);
  };

  const baseSlabName = (slab.name || '').replace(/\s+\d+(\.\d+)?$/, '').trim().toLowerCase();
  const matchedProduct = products?.find(p => {
    const pCat = (p.category || p.productName || p.name || '').trim().toLowerCase();
    const basePCat = pCat.replace(/\s+\d+(\.\d+)?$/, '').trim();
    return (
      (p.id && (p.id === slab.id || (p as any).slabId === slab.id)) ||
      (slab.name && slab.name.toLowerCase().startsWith(pCat)) ||
      (baseSlabName && (baseSlabName === basePCat || slab.name.toLowerCase().startsWith(basePCat)))
    );
  });

  // Smart dimension parser and normalizer so all copied/generated slabs match original spec format
  const parseDimensions = (sizeRaw: string) => {
    if (!sizeRaw) return '';
    const cleanSize = sizeRaw.replace(/ x (\d+MM)/i, ' | $1').replace(/ A- (\d+MM)/i, ' | $1');
    const lMatch = cleanSize.match(/(\d+(?:\.\d+)?)\s*L/i);
    const wMatch = cleanSize.match(/(\d+(?:\.\d+)?)\s*W/i);
    const tMatch = cleanSize.match(/\|\s*(\d+(?:\.\d+)?)\s*MM/i) || cleanSize.match(/(\d+(?:\.\d+)?)\s*MM/i);
    const lVal = lMatch ? parseFloat(lMatch[1]) : 0;
    const wVal = wMatch ? parseFloat(wMatch[1]) : 0;
    const dimsPart = cleanSize.split('|')[0].toLowerCase();

    // Explicit unit in string ALWAYS takes precedence!
    let u = 'inch';
    if (dimsPart.includes('inch') || dimsPart.includes('"')) {
      u = 'inch';
    } else if (dimsPart.includes('feet') || dimsPart.includes('ft') || dimsPart.includes('sq_ft') || dimsPart.includes('sqft')) {
      u = 'feet';
    } else if (dimsPart.includes('mm')) {
      u = 'mm';
    } else {
      const prodUnit = (matchedProduct?.dimensionUnit || matchedProduct?.unit || defaultProjectUnit || '').toLowerCase();
      if (prodUnit.includes('feet') || prodUnit.includes('ft') || prodUnit.includes('sq')) {
        u = 'feet';
      } else if (prodUnit === 'mm' || prodUnit.includes('milli')) {
        u = 'mm';
      } else {
        u = 'inch';
      }
    }

    if (lMatch && wMatch) {
      const l = lVal;
      const w = wVal;
      const t = tMatch ? tMatch[1] : (matchedProduct?.breadth || matchedProduct?.thickness || '10');
      const area = u === 'feet' ? l * w : u === 'mm' ? (l * w) / 92903.04 : (l * w) / 144;
      const uLabel = u === 'feet' ? 'Feet' : u === 'mm' ? 'MM' : 'Inch';
      return `${l}L x ${w}W ${uLabel} | ${t}MM (${area.toFixed(2)} Sq.Ft)`;
    }
    return cleanSize;
  };

  const dimensionStr = slab.size
    ? parseDimensions(slab.size)
    : (matchedProduct 
      ? `${matchedProduct.length || 0}L A- ${matchedProduct.width || 0}W ${matchedProduct.breadth ? `| ${matchedProduct.breadth}MM` : ''}` 
      : (slab.pieces?.[0]?.size ? parseDimensions(slab.pieces[0].size) : ''));

  const dimsOnlyLower = ((dimensionStr || slab?.size || '').split('|')[0].split('(')[0] || '').toLowerCase();
  const rawUnit = (
    dimsOnlyLower.includes('inch') || dimsOnlyLower.includes('"') ? 'inch' :
    dimsOnlyLower.includes('feet') || /\bft\b/.test(dimsOnlyLower) || dimsOnlyLower.includes("'") || dimsOnlyLower.includes('sq_ft') || dimsOnlyLower.includes('sqft') ? 'feet' :
    /\bmm\b/.test(dimsOnlyLower) ? 'mm' :
    matchedProduct?.unit || 'inch'
  );
  const unitLabel = rawUnit.toLowerCase() === 'inch' || rawUnit.toLowerCase() === 'inches' ? 'Inch'
    : rawUnit.toLowerCase() === 'feet' || rawUnit.toLowerCase() === 'ft' ? 'Feet'
    : rawUnit.toLowerCase() === 'sq_ft' || rawUnit.toLowerCase() === 'sqft' ? 'Sq.Ft'
    : rawUnit.toLowerCase() === 'mm' ? 'MM'
    : (rawUnit.charAt(0).toUpperCase() + rawUnit.slice(1));

  const rawReqStages = Array.isArray(slab.requiredStages) && slab.requiredStages.length > 0
    ? slab.requiredStages.filter((s: string) =>
        s !== 'Polishing' || !slab.requiredStages.some((rs: string) => rs === 'Polishing - Honed' || rs === 'Polishing - Mirror')
      )
    : ['Production'];
  const requiredStages = rawReqStages.length > 0 ? rawReqStages : ['Production'];

  const handleToggleStage = async (stageKey: string, e: React.MouseEvent | React.ChangeEvent) => {
    e.stopPropagation();
    let newRequired;
    const isCurrentlyChecked = getStageColumnMatch(requiredStages, stageKey);
    
    if (isCurrentlyChecked) {
      newRequired = requiredStages.filter((s: string) => s !== stageKey && !(stageKey === 'Polishing' && s === 'Polishing'));
    } else {
      newRequired = [...requiredStages.filter((s: string) => s !== 'Polishing'), stageKey];
    }
    try {
      await updateSlab({ id: slab.id, data: { requiredStages: newRequired } }).unwrap();
    } catch (err) {
      console.error(err);
    }
  };

  const getStageStatus = (stageKey: string) => {
    const normalizedStageName = stageKey.split(' - ')[0];
    const isRequired = getStageColumnMatch(requiredStages, stageKey);
    if (!isRequired) return 'N/A';

    const BASE_STAGES = ['Production', 'Bridge Cutting', 'Polishing', 'Packing', 'Dispatch'];
    const stageIdx = BASE_STAGES.indexOf(normalizedStageName);
    const targetQty = (slab.pieces && slab.pieces.length > 0) ? slab.pieces.length : 1;

    let piecesCompleted = 0;
    let piecesActive = 0;
    if (slab.pieces && slab.pieces.length > 0) {
      for (const p of slab.pieces) {
        const pStage = (p.stage || 'Production').split(' - ')[0].replace(' Work', '').trim();
        const pIdx = BASE_STAGES.indexOf(pStage);
        const hasCompletedLog = p.logs && p.logs.some((l: any) => {
          const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
          return (lStage === normalizedStageName || lStage.startsWith(normalizedStageName)) && (l.status === 'completed' || l.status === 'approved');
        });
        const hasApprovedPieceLog = productionLogs && productionLogs.some((l: any) => {
          if (l.approvalStatus !== 'approved') return false;
          const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
          if (lStage !== normalizedStageName && !lStage.startsWith(normalizedStageName)) return false;
          return l.pieceIds && l.pieceIds.includes(p.id);
        });
        const isPending = p.status === 'pending' || p.status === 'not_started';
        const isCurrentStageCompleted = !isPending && pStage === normalizedStageName && (p.status === 'completed' || p.status === 'approved');

        if (hasCompletedLog || hasApprovedPieceLog || isCurrentStageCompleted) {
          piecesCompleted++;
        } else if ((!p.logs || p.logs.length === 0) && !isPending && pIdx > stageIdx) {
          piecesCompleted++;
        } else if (pIdx === stageIdx && (p.status === 'active' || p.status === 'in_progress')) {
          piecesActive++;
        }
      }

      // Also account for slab-level production logs that don't have explicit pieceIds (only when pieces don't have individual logs)
      const hasAnyPieceLogs = slab.pieces.some((p: any) => p.logs && p.logs.length > 0);
      if (!hasAnyPieceLogs && piecesCompleted < slab.pieces.length && productionLogs) {
        const slabLevelLogs = productionLogs.filter((l: any) => {
          if (l.approvalStatus !== 'approved') return false;
          const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
          if (lStage !== normalizedStageName && !lStage.startsWith(normalizedStageName)) return false;
          return l.slabId === slab.id && (!l.pieceIds || l.pieceIds.length === 0);
        });
        const slabLevelQty = slabLevelLogs.reduce((acc: number, l: any) => acc + (l.quantityProduced || 0), 0);
        piecesCompleted = Math.max(piecesCompleted, Math.min(slab.pieces.length, slabLevelQty));
      }

      if (piecesCompleted >= slab.pieces.length) return 'Completed';
      if (piecesCompleted > 0 || piecesActive > 0) return 'In Progress';
      return 'Not Started';
    }

    if (targetQty > 0 && productionLogs) {
      const stageLogs = productionLogs.filter((l: any) => 
        l.approvalStatus === 'approved' &&
        (l.stage === normalizedStageName || l.stage === `${normalizedStageName} Work` || l.stage.startsWith(normalizedStageName)) &&
        (l.productName === slab.name || l.productId === slab.id || l.slabId === slab.id)
      );
      const sumQty = stageLogs.reduce((acc: number, l: any) => acc + (l.quantityProduced || 0), 0);
      if (sumQty >= targetQty) return 'Completed';
      if (sumQty > 0) return 'In Progress';
    }

    return 'Not Started';
  };

  const DEFAULT_STAGE_COLUMNS = [
    { key: 'Production', label: 'Production', route: 'production' },
    { key: 'Bridge Cutting', label: 'Bridge Cutting', route: 'bridge_cutting' },
    { key: 'Polishing - Honed', label: 'Honed', route: 'polishing' },
    { key: 'Polishing - Mirror', label: 'Mirror', route: 'polishing' }
  ];
  const STAGE_COLUMNS = (activeStageColumns && activeStageColumns.length > 0) ? activeStageColumns : DEFAULT_STAGE_COLUMNS;

  const calculateSlabCompletedPieces = () => {
    const totalSubPieces = slab.pieces && slab.pieces.length > 0 ? slab.pieces.length : 1;
    const reqStages = requiredStages;
    const hasProduction = reqStages.includes('Production');
    const hasBridgeCutting = reqStages.includes('Bridge Cutting');
    const hasPolishing = reqStages.some((s: string) => s.startsWith('Polishing'));
    const hasPacking = reqStages.includes('Packing');
    const hasDispatch = reqStages.includes('Dispatch');

    let wProd = hasProduction ? 50 : 0;
    let wBridge = hasBridgeCutting ? 15 : 0;
    let wPoli = hasPolishing ? 15 : 0;
    let wPack = hasPacking ? 10 : 0;
    let wDisp = hasDispatch ? 10 : 0;

    const totalWeight = wProd + wBridge + wPoli + wPack + wDisp;
    if (totalWeight > 0) {
      wProd = (wProd / totalWeight);
      wBridge = (wBridge / totalWeight);
      wPoli = (wPoli / totalWeight);
      wPack = (wPack / totalWeight);
      wDisp = (wDisp / totalWeight);
    } else {
      return 0;
    }

    const BASE_STAGES = ['Production', 'Bridge Cutting', 'Polishing', 'Packing', 'Dispatch'];

    const getStageCompletionRatio = (stageName: string) => {
      if (slab.pieces && slab.pieces.length > 0) {
        let completedCount = 0;
        slab.pieces.forEach((p: any) => {
          const pStage = (p.stage || 'Production').split(' - ')[0].replace(' Work', '').trim();
          const pIdx = BASE_STAGES.indexOf(pStage);
          const stageIdx = BASE_STAGES.indexOf(stageName);
          const hasLog = p.logs && p.logs.some((l: any) => {
            const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
            return (lStage === stageName || lStage.startsWith(stageName)) && (l.status === 'completed' || l.status === 'approved');
          });
          const hasApprovedPieceLog = productionLogs && productionLogs.some((l: any) => {
            if (l.approvalStatus !== 'approved') return false;
            const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
            if (lStage !== stageName && !lStage.startsWith(stageName)) return false;
            return l.pieceIds && l.pieceIds.includes(p.id);
          });
          if (hasLog || hasApprovedPieceLog || (pStage === stageName && p.status === 'completed') || pIdx > stageIdx) {
            completedCount++;
          }
        });

        // Also credit slab-level quantity if any
        if (completedCount < totalSubPieces && productionLogs) {
          const slabLevelLogs = productionLogs.filter((l: any) => {
            if (l.approvalStatus !== 'approved') return false;
            const lStage = (l.stage || '').split(' - ')[0].replace(' Work', '').trim();
            if (lStage !== stageName && !lStage.startsWith(stageName)) return false;
            return l.slabId === slab.id && (!l.pieceIds || l.pieceIds.length === 0);
          });
          const slabLevelQty = slabLevelLogs.reduce((acc: number, l: any) => acc + (l.quantityProduced || 0), 0);
          completedCount = Math.max(completedCount, Math.min(totalSubPieces, slabLevelQty));
        }

        return Math.min(1.0, completedCount / totalSubPieces);
      }
      return slab.status === 'completed' ? 1.0 : 0;
    };

    const cProd = hasProduction ? (slab.status === 'completed' ? 1.0 : getStageCompletionRatio('Production')) : 0;
    const cBridge = hasBridgeCutting ? getStageCompletionRatio('Bridge Cutting') : 0;
    const cPoli = hasPolishing ? getStageCompletionRatio('Polishing') : 0;
    const cPack = hasPacking ? getStageCompletionRatio('Packing') : 0;
    const cDisp = hasDispatch ? getStageCompletionRatio('Dispatch') : 0;

    const fraction = (wProd * cProd) + (wBridge * cBridge) + (wPoli * cPoli) + (wPack * cPack) + (wDisp * cDisp);
    return parseFloat((fraction * totalSubPieces).toFixed(2));
  };

  const calculateOverallStatus = () => {
    const reqStages = requiredStages;
    const stoneReqStages = reqStages.filter((st: string) => st !== 'N/A' && st !== 'Packing' && st !== 'Dispatch');
    const activeReqStages = stoneReqStages.length > 0 ? stoneReqStages : ['Production'];

    const stageStatuses = activeReqStages.map((st: string) => ({
      stage: st,
      status: getStageStatus(st)
    }));

    // If ALL required stone stages (Production, Bridge Cutting, Polishing) are 100% Completed, the slab is Completed!
    if (stageStatuses.every(s => s.status === 'Completed' || s.status === 'N/A')) {
      return 'Completed';
    }

    // If ANY required stone stage has started (In Progress or Completed), the slab is Work in Progress
    if (stageStatuses.some(s => s.status === 'In Progress' || s.status === 'Completed')) {
      return 'Work in Progress';
    }

    return 'Not Started';
  };

  const completedPiecesVal = calculateSlabCompletedPieces();
  const overallStatus = calculateOverallStatus();
  const displayQty = (slab.pieces && slab.pieces.length > 0) ? slab.pieces.length : 1;

  const overallStatusStyle = {
    bgcolor: (overallStatus === 'Work in Progress' || overallStatus === 'In Production') ? '#ECFDF5' : (overallStatus === 'Completed' ? '#EFF6FF' : '#F1F5F9'),
    color: (overallStatus === 'Work in Progress' || overallStatus === 'In Production') ? '#059669' : (overallStatus === 'Completed' ? '#1D4ED8' : '#64748B'),
    border: '1px solid',
    borderColor: (overallStatus === 'Work in Progress' || overallStatus === 'In Production') ? '#A7F3D0' : (overallStatus === 'Completed' ? '#DBEAFE' : '#E2E8F0')
  };

  const renderStageControl = (col: { key: string; label: string; route: string }) => {
    const isChecked = getStageColumnMatch(requiredStages, col.key);

    if (isPlanningMode) {
      return (
        <Box
          onClick={(e) => handleToggleStage(col.key, e)}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1.25,
            py: 0.5,
            borderRadius: 1.75,
            bgcolor: isChecked ? '#F0FDF4' : '#F8FAFC',
            border: '1px solid',
            borderColor: isChecked ? '#86EFAC' : '#E2E8F0',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { borderColor: '#16A34A', bgcolor: '#DCFCE7' }
          }}
        >
          <Checkbox
            size="small"
            checked={isChecked}
            sx={{ p: 0, '&.Mui-checked': { color: '#16A34A' } }}
          />
          <Typography variant="caption" sx={{ fontWeight: 700, color: isChecked ? '#166534' : '#64748B', fontSize: '0.76rem' }}>
            {col.label}
          </Typography>
        </Box>
      );
    }

    if (!isChecked) {
      return <Typography variant="caption" sx={{ color: '#CBD5E1', fontWeight: 600 }}>—</Typography>;
    }

    const status = getStageStatus(col.key);
    let bgcolor = '#F8FAFC';
    let borderColor = '#E2E8F0';
    let color = '#64748B';
    let icon = <CircleIcon sx={{ fontSize: 7, color: '#94A3B8' }} />;

    if (status === 'Completed') {
      bgcolor = '#ECFDF5';
      borderColor = '#A7F3D0';
      color = '#065F46';
      icon = <CheckCircleRoundedIcon sx={{ fontSize: 14, color: '#059669' }} />;
    } else if (status === 'In Progress') {
      bgcolor = '#FFFBEB';
      borderColor = '#FDE68A';
      color = '#92400E';
      icon = <CircleIcon sx={{ fontSize: 8, color: '#D97706' }} />;
    }

    return (
      <Tooltip title={`Open ${col.label} Workspace`}>
        <Box
          onClick={() => navigate(`/projects/${projectId}/slab/${slab.id}/stage/${col.route}`)}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1.25,
            py: 0.5,
            borderRadius: 1.75,
            bgcolor,
            border: '1px solid',
            borderColor,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            '&:hover': { borderColor: '#3B82F6', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.15)', transform: 'translateY(-1px)' }
          }}
        >
          {icon}
          <Typography variant="caption" sx={{ fontWeight: 700, color, fontSize: '0.76rem' }}>
            {col.label}
          </Typography>
          <OpenInNewRoundedIcon sx={{ fontSize: 11, color: '#94A3B8', opacity: 0.7 }} />
        </Box>
      </Tooltip>
    );
  };

  const actionMenuElement = (
    <Menu
      anchorEl={menuAnchor}
      open={isMenuOpen}
      onClose={handleCloseMenu}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 2.5,
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            minWidth: 195,
            p: 0.5
          }
        }
      }}
    >
      <MenuItem
        onClick={(e) => {
          handleCloseMenu(e);
          onOpenQuickAction(slab, 'add');
        }}
        sx={{ py: 1, gap: 1.5, color: '#059669' }}
      >
        <ListItemIcon sx={{ minWidth: 'auto', color: '#059669' }}>
          <AddCircleOutlineRoundedIcon sx={{ fontSize: 19 }} />
        </ListItemIcon>
        <Typography sx={{ fontWeight: 700, fontSize: '0.84rem' }}>
          + Quick Complete Piece
        </Typography>
      </MenuItem>

      <Divider sx={{ my: 0.5 }} />

      <MenuItem
        onClick={(e) => {
          handleCloseMenu(e);
          onEdit(slab);
        }}
        sx={{ py: 1, gap: 1.5, color: '#475569' }}
      >
        <ListItemIcon sx={{ minWidth: 'auto', color: '#64748B' }}>
          <EditIcon sx={{ fontSize: 17 }} />
        </ListItemIcon>
        <Typography sx={{ fontWeight: 600, fontSize: '0.82rem' }}>
          Edit Slab Spec
        </Typography>
      </MenuItem>

      <MenuItem
        onClick={(e) => {
          handleCloseMenu(e);
          onDelete(slab.id);
        }}
        sx={{ py: 1, gap: 1.5, color: '#DC2626' }}
      >
        <ListItemIcon sx={{ minWidth: 'auto', color: '#DC2626' }}>
          <DeleteIcon sx={{ fontSize: 18 }} />
        </ListItemIcon>
        <Typography sx={{ fontWeight: 700, fontSize: '0.82rem' }}>
          Delete Slab
        </Typography>
      </MenuItem>
    </Menu>
  );

  if (variant === 'card') {
    return (
      <Card
        elevation={0}
        sx={{
          p: 1.75,
          borderRadius: 3,
          border: '1px solid',
          borderColor: isSelected ? '#93C5FD' : '#E2E8F0',
          bgcolor: isSelected ? '#F0F9FF' : '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25
        }}
      >
        {/* Top Row: Checkbox + Slab Name + Overall Status + Quick Menu */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <Checkbox
            checked={isSelected}
            onChange={onToggleSelect}
            sx={{ p: 0.5, mt: -0.25, '&.Mui-checked': { color: '#1D4ED8' } }}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 800,
                color: '#0F172A',
                fontSize: '0.92rem',
                textTransform: 'uppercase',
                wordBreak: 'break-word'
              }}
            >
              {slab.name}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
              <Chip
                label={`${displayQty} Piece${displayQty !== 1 ? 's' : ''}`}
                size="small"
                sx={{
                  bgcolor: '#EFF6FF',
                  color: '#1D4ED8',
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  height: 22,
                  borderRadius: 1.5,
                  border: '1px solid #DBEAFE'
                }}
              />
              <Chip
                label={overallStatus}
                size="small"
                sx={{ fontWeight: 800, fontSize: '0.72rem', height: 22, ...overallStatusStyle }}
              />
            </Box>
          </Box>
          <IconButton
            size="small"
            onClick={handleOpenMenu}
            aria-label="Quick Actions"
            sx={{
              color: '#334155',
              width: 36,
              height: 36,
              border: '1px solid #E2E8F0',
              bgcolor: '#F8FAFC',
              flexShrink: 0
            }}
          >
            <MoreVertIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        {/* Spec & Unit */}
        {dimensionStr ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 2, px: 1.25, py: 0.5, maxWidth: '100%' }}>
              <StraightenRoundedIcon sx={{ fontSize: 15, color: '#64748B', flexShrink: 0 }} />
              <Typography variant="body2" sx={{ color: '#334155', fontWeight: 600, fontSize: '0.8rem', wordBreak: 'break-word' }}>
                {dimensionStr}
              </Typography>
            </Box>
            <Chip
              label={unitLabel}
              size="small"
              sx={{
                bgcolor: '#FFFFFF',
                color: '#475569',
                fontWeight: 800,
                fontSize: '0.72rem',
                height: 22,
                borderRadius: 1.5,
                border: '1px solid #CBD5E1'
              }}
            />
          </Box>
        ) : (
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>Standard Spec</Typography>
        )}

        {/* Stage Pills / Toggles */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {STAGE_COLUMNS.map(col => (
            <React.Fragment key={col.key}>
              {renderStageControl(col)}
            </React.Fragment>
          ))}
        </Box>

        {/* Footer Details CTA */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 1, borderTop: '1px solid #F1F5F9', gap: 1 }}>
          <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
            Done: {completedPiecesVal} / {displayQty} pcs
          </Typography>
          <Button
            size="small"
            variant="outlined"
            endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 14 }} />}
            onClick={() => navigate(`/projects/${projectId}/slab/${slab.id}/stage/production`)}
            sx={{
              fontWeight: 700,
              fontSize: '0.78rem',
              textTransform: 'none',
              color: '#0284C7',
              borderColor: '#BAE6FD',
              bgcolor: '#F0F9FF',
              borderRadius: 2
            }}
          >
            Open Details
          </Button>
        </Box>

        {actionMenuElement}
      </Card>
    );
  }

  return (
    <TableRow 
      sx={{ 
        bgcolor: isSelected ? '#F0F9FF' : (index % 2 === 0 ? '#FFFFFF' : '#FBFBFB'), 
        '&:hover': { bgcolor: isSelected ? '#E0F2FE' : '#F8FAFC' }, 
        transition: 'background-color 0.15s ease' 
      }}
    >
      {/* Checkbox */}
      <TableCell padding="checkbox" sx={{ pl: 2, py: 1.75 }}>
        <Checkbox 
          checked={isSelected} 
          onChange={onToggleSelect} 
          sx={{ '&.Mui-checked': { color: '#1D4ED8' } }} 
        />
      </TableCell>

      {/* Product / Slab Name */}
      <TableCell sx={{ py: 1.75, whiteSpace: 'nowrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem', textTransform: 'uppercase' }}>
              {slab.name}
            </Typography>
            <Chip 
              label={`${displayQty} Piece${displayQty !== 1 ? 's' : ''}`} 
              size="small" 
              sx={{ 
                mt: 0.5, 
                bgcolor: '#EFF6FF', 
                color: '#1D4ED8', 
                fontWeight: 700, 
                fontSize: '0.72rem', 
                height: 22, 
                borderRadius: 1.5, 
                border: '1px solid #DBEAFE' 
              }} 
            />
          </Box>
        </Box>
      </TableCell>

      {/* Original Spec + Unit Badge */}
      <TableCell sx={{ py: 1.75, whiteSpace: 'nowrap' }}>
        {dimensionStr ? (
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, flexWrap: 'nowrap' }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 2, px: 1.25, py: 0.5 }}>
              <StraightenRoundedIcon sx={{ fontSize: 15, color: '#64748B' }} />
              <Typography variant="body2" sx={{ color: '#334155', fontWeight: 600, fontSize: '0.82rem' }}>
                {dimensionStr}
              </Typography>
            </Box>
            <Chip 
              label={unitLabel} 
              size="small" 
              sx={{ 
                bgcolor: '#FFFFFF', 
                color: '#475569', 
                fontWeight: 800, 
                fontSize: '0.72rem', 
                height: 22, 
                borderRadius: 1.5, 
                border: '1px solid #CBD5E1',
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
              }} 
            />
          </Box>
        ) : (
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>Standard Spec</Typography>
        )}
      </TableCell>

      {/* Stage Columns: Production, Polishing (Honed), Polishing (Mirror), Packing, Dispatch */}
      {STAGE_COLUMNS.map(col => (
        <TableCell key={col.key} sx={{ verticalAlign: 'middle', py: 1.75, whiteSpace: 'nowrap' }}>
          {renderStageControl(col)}
        </TableCell>
      ))}

      {/* Overall Status */}
      <TableCell sx={{ py: 1.75, whiteSpace: 'nowrap' }}>
        <Chip 
          label={overallStatus} 
          size="small" 
          sx={{ 
            fontWeight: 800, 
            fontSize: '0.72rem', 
            height: 24, 
            ...overallStatusStyle
          }} 
        />
      </TableCell>

      {/* Actions */}
      <TableCell align="center" sx={{ py: 1.75, whiteSpace: 'nowrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
          {/* Details Link */}
          <Button
            size="small"
            variant="text"
            onClick={() => navigate(`/projects/${projectId}/slab/${slab.id}/stage/production`)}
            sx={{
              fontWeight: 700,
              fontSize: '0.78rem',
              textTransform: 'none',
              color: '#0284C7',
              p: 0.5,
              minWidth: 'auto',
              '&:hover': { bgcolor: '#F0F9FF' }
            }}
          >
            Details
          </Button>

          {/* Three-Dot Menu (⋮) for + / - / Edit / Delete */}
          <Tooltip title="Quick Actions (+ / - / Edit / Delete)">
            <IconButton
              size="small"
              onClick={handleOpenMenu}
              sx={{
                color: '#334155',
                p: 0.6,
                border: '1px solid #E2E8F0',
                bgcolor: '#F8FAFC',
                '&:hover': { bgcolor: '#F1F5F9', borderColor: '#CBD5E1' }
              }}
            >
              <MoreVertIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>

          {actionMenuElement}
        </Box>
      </TableCell>
    </TableRow>
  );
};

const filter = createFilterOptions<any>();

const parseSizeAreaSqFt = (sizeStr?: string | null): number => {
  if (!sizeStr) return 0;
  const raw = String(sizeStr);
  const explicitMatch = raw.match(/([\d.]+)\s*Sq\.?Ft/i);
  if (explicitMatch && explicitMatch[1]) {
    return parseFloat(explicitMatch[1]) || 0;
  }
  const dimsPart = (raw.split('|')[0] || '').toLowerCase();
  const lMatch = raw.match(/(\d+(?:\.\d+)?)\s*L/i) || dimsPart.match(/(\d+(?:\.\d+)?)/);
  const wMatch = raw.match(/(\d+(?:\.\d+)?)\s*W/i) || dimsPart.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
  if (lMatch && lMatch[1] && wMatch && wMatch[1]) {
    const l = parseFloat(lMatch[1]) || 0;
    const w = parseFloat(wMatch[1]) || 0;
    if (dimsPart.includes('feet') || dimsPart.includes('ft') || dimsPart.includes('sq_ft') || dimsPart.includes('sqft')) {
      return l * w;
    }
    if (dimsPart.includes('mm')) {
      return (l * w) / 92903.04;
    }
    return (l * w) / 144;
  }
  return 0;
};

const getExistingPiecesAreaForSlab = (slab: any): number => {
  if (!slab || !Array.isArray(slab.pieces) || slab.pieces.length === 0) return 0;
  if (slab.pieces.length === 1 && String(slab.pieces[0]?.productName || '').includes('(Full Slab)')) {
    return 0;
  }
  const sum = slab.pieces.reduce((acc: number, p: any) => acc + parseSizeAreaSqFt(p.size), 0);
  return Math.round(sum * 100) / 100;
};

const getSlabAllowedStages = (slab: any): string[] => {
  if (slab?.requiredStages && Array.isArray(slab.requiredStages) && slab.requiredStages.length > 0) {
    const filtered = slab.requiredStages.filter((s: string) => s !== 'Polishing');
    return filtered.length > 0 ? filtered : ['Production'];
  }
  return ['Production'];
};

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobile, isCompact } = useResponsive();

  // Quick Action, Revert & Chat State
  const [quickActionSlab, setQuickActionSlab] = useState<any>(null);
  const [quickActionMode, setQuickActionMode] = useState<'add' | 'edit'>('add');
  const [isQuickActionOpen, setIsQuickActionOpen] = useState<boolean>(false);
  const [revertSlab, setRevertSlab] = useState<any>(null);
  const [isRevertOpen, setIsRevertOpen] = useState<boolean>(false);
  const [chatSlab, setChatSlab] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  const handleOpenQuickAction = (slab: any, mode: 'add' | 'edit') => {
    setQuickActionSlab(slab);
    setQuickActionMode(mode);
    setIsQuickActionOpen(true);
  };

  const handleOpenRevert = (slab: any) => {
    setRevertSlab(slab);
    setIsRevertOpen(true);
  };

  const handleOpenChat = (slab?: any) => {
    const slabsList = Array.isArray(project?.slabs) ? project.slabs : [];
    const slabNames = slabsList.map((s: any) => s?.name).filter(Boolean);
    const slabSummary =
      slabNames.length > 0
        ? `${slabNames.length} ${slabNames.length === 1 ? 'Slab' : 'Slabs'}: ${slabNames.slice(0, 4).join(', ')}${slabNames.length > 4 ? ` +${slabNames.length - 4} more` : ''}`
        : 'Work Order Discussion';

    const resolvedRoom = {
      id: slab?.id || id,
      projectId: id,
      name: project?.clientName || project?.name || 'Work Order Chat',
      clientName: project?.clientName || project?.name || 'Work Order Chat',
      customerPhoto: project?.customerPhoto || '',
      size: slabSummary
    };
    setChatSlab(resolvedRoom);
    setIsChatOpen(true);
  };
  const { data: project, isLoading, refetch } = useGetProjectByIdQuery(id as string);
  const { data: drawings, refetch: refetchDrawings } = useGetDrawingsQuery(id as string);
  const [updateProject] = useUpdateProjectMutation();
  const [slabDialogOpen, setSlabDialogOpen] = useState(false);
  const [isTermsDialogOpen, setIsTermsDialogOpen] = useState(false);
  const [createQuotation] = useCreateQuotationMutation();
  const [updateQuotation] = useUpdateQuotationMutation();
  const { data: quotationTerms = [], refetch: refetchTerms } = useGetQuotationTermsQuery(undefined, {
    skip: !isTermsDialogOpen
  });
  const [addQuotationTerm] = useAddQuotationTermMutation();
  const [createInvoice, { isLoading: isCreatingInvoice }] = useCreateInvoiceMutation();
  const [uploadFiles] = useUploadFilesMutation();
  const [addDrawing] = useAddDrawingMutation();
  const [approveDrawing] = useApproveDrawingMutation();
  const { data: projectMaterials, refetch: refetchMaterials } = useGetProjectMaterialsQuery(id as string, { skip: !id });
  const [reserveMaterial] = useReserveProjectMaterialMutation();
  const [deleteProjectMaterial] = useDeleteProjectMaterialMutation();
  const { data: productionLogs, refetch: refetchProduction } = useGetProjectProductionLogsQuery(id as string, { skip: !id });
  const [createProductionLog] = useCreateProductionLogMutation();
  const [updateProductionLog] = useUpdateProductionLogMutation();
  const { data: inventoryItems } = useGetInventoryQuery(undefined, {
    skip: !slabDialogOpen
  });
  const [createInventoryItem] = useCreateInventoryMutation();
  const { data: allMachineLogs, isLoading: machineLogsLoading } = useGetMachineLogsQuery();
  const { data: machines = [] } = useGetMachinesQuery();
  const projectMachineLogs = allMachineLogs?.filter((log: any) => log.projectId === id) || [];

  const { data: rawProjectSlabs, refetch: refetchSlabs } = useGetSlabsQuery(id as string, { skip: !id });
  const projectSlabs = useMemo(() => {
    if (!rawProjectSlabs || !Array.isArray(rawProjectSlabs)) return [];
    const seen = new Set<string>();
    const deduplicated: any[] = [];
    for (const slab of rawProjectSlabs) {
      const norm = (slab.name || '').trim().toLowerCase();
      if (norm && seen.has(norm)) {
        continue;
      }
      if (norm) seen.add(norm);
      deduplicated.push(slab);
    }
    return deduplicated;
  }, [rawProjectSlabs]);
  const [createSlab] = useCreateSlabMutation();
  const [updateSlab] = useUpdateSlabMutation();
  const [deleteSlab] = useDeleteSlabMutation();
  const [syncSlabs] = useSyncSlabsMutation();
  const [addPieces, { isLoading: isAddingPieces }] = useAddPiecesMutation();
  const [manualApprovalOpen, setManualApprovalOpen] = useState(false);
  const [materialPlanningOpen, setMaterialPlanningOpen] = useState(false);

  // Check if any slab in the work order requires Packing or Dispatch stages
  const hasPackingStage = useMemo(() => {
    if (!projectSlabs || projectSlabs.length === 0) return false;
    return projectSlabs.some((s: any) => {
      const stages = Array.isArray(s.requiredStages) && s.requiredStages.length > 0
        ? s.requiredStages
        : ['Production'];
      return stages.includes('Packing') || stages.includes('Packing Work');
    });
  }, [projectSlabs]);

  const hasDispatchStage = useMemo(() => {
    if (!projectSlabs || projectSlabs.length === 0) return false;
    return projectSlabs.some((s: any) => {
      const stages = Array.isArray(s.requiredStages) && s.requiredStages.length > 0
        ? s.requiredStages
        : ['Production'];
      return stages.includes('Dispatch') || stages.includes('Dispatch Work');
    });
  }, [projectSlabs]);

  const [bulkCreateSlabs, { isLoading: isBulkCreatingSlabs }] = useBulkCreateSlabsMutation();
  const [replicateSlabTemplate, { isLoading: isReplicatingTemplate }] = useReplicateSlabTemplateMutation();

  // Project Default Unit (Persisted per project so unit chosen first time is retained everywhere)
  const [defaultProjectUnit, setDefaultProjectUnitState] = useState<string>(() => {
    return localStorage.getItem(`project_unit_${id}`) || 'inch';
  });
  const setDefaultProjectUnit = (u: string) => {
    setDefaultProjectUnitState(u);
    if (id) {
      localStorage.setItem(`project_unit_${id}`, u);
    }
  };

  useEffect(() => {
    if (project) {
      const qProd = project.quotations?.[0]?.products?.[0] || project.products?.[0];
      if (qProd?.dimensionUnit) {
        const u = qProd.dimensionUnit.toLowerCase();
        setDefaultProjectUnit(u === 'sq_ft' ? 'feet' : u);
      } else if (project.slabs?.[0]?.size) {
        const dimsPart = (String(project.slabs[0].size).split('|')[0].split('(')[0] || '').toLowerCase();
        if (dimsPart.includes('inch') || dimsPart.includes('"')) setDefaultProjectUnit('inch');
        else if (dimsPart.includes('feet') || /\bft\b/.test(dimsPart)) setDefaultProjectUnit('feet');
        else if (dimsPart.includes('sq_ft') || dimsPart.includes('sqft')) setDefaultProjectUnit('sq_ft');
        else if (/\bmm\b/.test(dimsPart)) setDefaultProjectUnit('mm');
      }
    }
  }, [project?.id]);

  // Master Maker State & Logic (Bulk Slabs & Pieces Generator)
  const [masterMakerOpen, setMasterMakerOpen] = useState(false);
  const [masterMakerTab, setMasterMakerTab] = useState<'replicate' | 'create'>('replicate');
  const [masterSourceSlabId, setMasterSourceSlabId] = useState<string>('');
  const [masterSourceSlab, setMasterSourceSlab] = useState<any>(null);
  const [masterTargetMode, setMasterTargetMode] = useState<'range' | 'checkboxes'>('range');
  const [masterFromSlabNum, setMasterFromSlabNum] = useState<string>('');
  const [masterToSlabNum, setMasterToSlabNum] = useState<string>('');
  const [masterSelectedTargetIds, setMasterSelectedTargetIds] = useState<string[]>([]);
  const [masterCopiesCount, setMasterCopiesCount] = useState<string>('1');
  const [masterBaseName, setMasterBaseName] = useState<string>('Stone');
  const [masterLength, setMasterLength] = useState<string>('20');
  const [masterWidth, setMasterWidth] = useState<string>('30');
  const [masterThickness, setMasterThickness] = useState<string>('10');
  const [masterUnit, setMasterUnit] = useState<string>('inch');
  const [masterRequiredStages, setMasterRequiredStages] = useState<string[]>(['Production']);
  const [masterGeneratedMatrix, setMasterGeneratedMatrix] = useState<any[]>([]);

  const generateMasterMatrixPreview = (
    baseName: string, 
    count: string | number, 
    len: string | number, 
    wid: string | number, 
    thick: string | number, 
    unit: string,
    reqStages: string[] = masterRequiredStages,
    sourceSlab: any = masterSourceSlab
  ) => {
    const countNum = parseInt(String(count), 10) || 0;
    const lenNum = parseFloat(String(len)) || 0;
    const widNum = parseFloat(String(wid)) || 0;
    const thickNum = parseFloat(String(thick)) || 0;
    const cleanBase = baseName.trim() || 'Stone';

    if (countNum <= 0) {
      setMasterGeneratedMatrix([]);
      return;
    }

    let areaSqFt = 0;
    const u = (unit || defaultProjectUnit || 'inch').toLowerCase();
    if (u === 'mm') {
      areaSqFt = (lenNum * widNum) / 92903.04;
    } else if (u === 'feet' || u === 'ft') {
      areaSqFt = (lenNum * widNum);
    } else {
      areaSqFt = (lenNum * widNum) / 144;
    }

    const isFt = u === 'feet' || u === 'ft';
    const isMM = u === 'mm';
    const unitLabel = isFt ? 'Feet' : (isMM ? 'MM' : 'Inch');
    const sizeStr = `${lenNum}L x ${widNum}W ${unitLabel} | ${thickNum}MM (${areaSqFt.toFixed(2)} Sq.Ft)`;

    const existingSlabCount = (projectSlabs || []).length;
    const matrix = [];

    for (let i = 1; i <= countNum; i++) {
      const slabNum = existingSlabCount + i;
      const slabName = `${cleanBase} ${slabNum}`;

      matrix.push({
        slabNumber: slabNum,
        name: slabName,
        length: lenNum,
        width: widNum,
        thickness: thickNum,
        unit: u,
        size: sizeStr,
        area: parseFloat(areaSqFt.toFixed(2)),
        requiredStages: reqStages,
        pieces: []
      });
    }
    setMasterGeneratedMatrix(matrix);
  };

  const initMasterMakerFromSlab = (slab: any, count: string | number = '1') => {
    if (!slab) return;
    setMasterSourceSlabId(slab.id);
    setMasterSourceSlab(slab);
    const countStr = String(count || '1');
    setMasterCopiesCount(countStr);
    const slabName = slab.name || 'Stone';
    const base = slabName.includes(' - ') ? slabName.split(' - ')[0] : slabName.replace(/[0-9]+$/, '').trim() || 'Stone';
    setMasterBaseName(base);

    let len = '20';
    let wid = '30';
    let thick = '10';
    let unit = defaultProjectUnit || 'inch';

    if (slab.size) {
      const raw = String(slab.size);
      const dimsPart = (raw.split('|')[0].split('(')[0] || '').toLowerCase();
      if (dimsPart.includes('inch') || dimsPart.includes('"')) unit = 'inch';
      else if (dimsPart.includes('feet') || /\bft\b/.test(dimsPart)) unit = 'feet';
      else if (dimsPart.includes('sq_ft') || dimsPart.includes('sqft')) unit = 'sq_ft';
      else if (/\bmm\b/.test(dimsPart)) unit = 'mm';
      else unit = 'inch';

      const matchL = raw.match(/([0-9.]+)\s*L/i);
      const matchW = raw.match(/([0-9.]+)\s*W/i);
      const matchT = raw.match(/\|\s*([0-9.]+)\s*MM/i) || raw.match(/([0-9.]+)\s*MM/i);

      if (matchL) len = matchL[1];
      if (matchW) wid = matchW[1];
      if (matchT) thick = matchT[1];
    }

    const reqStages = ['Production'];

    setMasterLength(len);
    setMasterWidth(wid);
    setMasterThickness(thick);
    setMasterUnit(unit);
    setDefaultProjectUnit(unit);
    setMasterRequiredStages(reqStages);

    generateMasterMatrixPreview(base, countStr, len, wid, thick, unit, reqStages, slab);
  };

  const handleApplyTemplateToSlabs = async () => {
    if (!masterSourceSlabId) {
      setSnackbarMessage('Please select a source template slab.');
      return;
    }
    const targetSlabsList = (projectSlabs || []).filter((s: any, idx: number) => {
      if (s.id === masterSourceSlabId) return false;
      if (masterTargetMode === 'checkboxes') {
        return masterSelectedTargetIds.includes(s.id);
      }
      const match = s.name.match(/\d+$/);
      const num = match ? parseInt(match[0], 10) : (idx + 1);
      const fromN = masterFromSlabNum.trim() === '' ? 0 : (parseInt(masterFromSlabNum, 10) || 0);
      const toN = masterToSlabNum.trim() === '' ? Infinity : (parseInt(masterToSlabNum, 10) || Infinity);
      return num >= fromN && num <= toN;
    });

    if (targetSlabsList.length === 0) {
      setSnackbarMessage('No target slabs found in the specified range/selection.');
      return;
    }

    try {
      const sourceSlab = (projectSlabs || []).find((s: any) => s.id === masterSourceSlabId);
      await replicateSlabTemplate({
        projectId: id as string,
        sourceSlabId: masterSourceSlabId,
        targetSlabIds: targetSlabsList.map((s: any) => s.id)
      }).unwrap();

      setSnackbarMessage(`Successfully replicated ${sourceSlab?.pieces?.length || 0} pieces and specs to ${targetSlabsList.length} Slabs!`);
      setMasterMakerOpen(false);
      refetchSlabs();
    } catch (err: any) {
      setSnackbarMessage(err?.data?.message || err?.message || 'Error replicating template to slabs');
    }
  };

  const handleSaveMasterMakerPieces = async () => {
    if (masterGeneratedMatrix.length === 0) {
      setSnackbarMessage('No slabs generated to save');
      return;
    }
    try {
      await bulkCreateSlabs({
        projectId: id as string,
        slabs: masterGeneratedMatrix
      }).unwrap();

      setSnackbarMessage(`Successfully created ${masterGeneratedMatrix.length} Slabs in Slabs & Production Planning!`);
      setMasterMakerOpen(false);
      refetchSlabs();
    } catch (err: any) {
      setSnackbarMessage(err?.data?.message || err?.message || 'Failed to generate slabs with Master Maker');
    }
  };

  const user = useSelector((state: any) => state.auth.user);
  const isSuperAdmin = (user?.role === 'admin' || user?.role === 'manager') && (!user?.modulesAccess || user.modulesAccess.length === 0);
  const hasCrmAccess = isSuperAdmin || (Array.isArray(user?.modulesAccess) && user.modulesAccess.includes('/crm'));
  const isCrmView = location.pathname.includes('/crm') && hasCrmAccess;

  const [activeStep, setActiveStep] = useState(0);
  const [viewingStepOverride, setViewingStepOverride] = useState<number | null>(null);

  React.useEffect(() => {
    // Auto-sync slabs removed per user request
  }, [project, projectSlabs]);

  const queryParams = new URLSearchParams(location.search);
  const viewParam = queryParams.get('view');

  React.useEffect(() => {
    if (viewParam !== null) {
      const parsedView = parseInt(viewParam, 10);
      if (isCrmView) {
        setViewingStepOverride(parsedView);
      } else {
        if (parsedView < 4) {
          navigate(`/crm/${id}?view=${parsedView}`, { replace: true });
        } else {
          setViewingStepOverride(parsedView);
          if (id) sessionStorage.setItem(`lastWOView_${id}`, String(parsedView));
        }
      }
    } else {
      setViewingStepOverride(null);
    }
  }, [viewParam, isCrmView, id, navigate]);

  // Open chat if navigated with chatSlabId param from Dashboard/Topbar alerts
  React.useEffect(() => {
    const chatSlabId = queryParams.get('chatSlabId');
    if (chatSlabId && id && project) {
      handleOpenChat({ id: chatSlabId });
      const p = new URLSearchParams(location.search);
      p.delete('chatSlabId');
      navigate({ search: p.toString() }, { replace: true });
    }
  }, [location.search, project, id, navigate]);
  const [designFinalizedDate, setDesignFinalizedDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [cameraPurpose, setCameraPurpose] = useState<'drawing' | 'clientPhoto'>('drawing');
  const [editSlabDialogOpen, setEditSlabDialogOpen] = useState(false);
  const [blockedEditSlab, setBlockedEditSlab] = useState<any | null>(null);

  const slabHasCustomPieces = (slabToCheck: any): boolean => {
    if (!slabToCheck || !Array.isArray(slabToCheck.pieces) || slabToCheck.pieces.length === 0) return false;
    if (slabToCheck.pieces.length === 1) {
      const p0 = slabToCheck.pieces[0];
      if (String(p0?.productName || '').includes('(Full Slab)')) return false;
      const isPending = !p0?.status || p0.status === 'pending' || p0.status === 'not_started';
      const hasNoLogs = !p0?.logs || p0.logs.length === 0;
      if (isPending && hasNoLogs && (String(p0?.productName || '').trim() === `${slabToCheck.name}.1` || p0?.size === slabToCheck.size)) {
        return false;
      }
    }
    return true;
  };
  const [editingSlabId, setEditingSlabId] = useState<string | null>(null);
  const [editSlabDims, setEditSlabDims] = useState({
    length: '',
    width: '',
    thickness: '',
    unit: 'inch'
  });
  const [slabForm, setSlabForm] = useState({ name: '', size: '', cost: 0, inventoryId: '', requiredStages: ['Production'] });
  const [materialSource, setMaterialSource] = useState('unnati');
  const [clientSlabs, setClientSlabs] = useState([{ isUnnati: true, unnatiId: '', unnatiQty: '', materialName: '', blockNo: '', unit: 'inch', length: '', width: '', thickness: '' }]);
  const [clientMaterialUnit, setClientMaterialUnit] = useState<'inch' | 'feet'>('inch');
  const [isReservingClientMaterial, setIsReservingClientMaterial] = useState(false);
  const [reservedMaterialTab, setReservedMaterialTab] = useState(0);
  const isReservingRef = useRef(false);
  const isEditingRef = useRef(false);

  const isPlanningMode = false;

  const [selectedSlabIds, setSelectedSlabIds] = useState<string[]>([]);
  const [bulkStages, setBulkStages] = useState<string[]>(['Production']);

  useEffect(() => {
    if (selectedSlabIds.length > 0 && projectSlabs && projectSlabs.length > 0) {
      const selected = projectSlabs.filter((s: any) => selectedSlabIds.includes(s.id));
      const firstWithStages = selected.find((s: any) => s.requiredStages && s.requiredStages.length > 0);
      if (firstWithStages?.requiredStages) {
        const normalized = Array.from(new Set<string>(
          firstWithStages.requiredStages.filter((s: string) => s !== 'Polishing')
        ));
        setBulkStages(normalized.length > 0 ? normalized : ['Production']);
      } else {
        setBulkStages(['Production']);
      }
    } else {
      setBulkStages(['Production']);
    }
  }, [selectedSlabIds, projectSlabs]);
  const [slabSearchQuery, setSlabSearchQuery] = useState<string>('');
  const [slabCategoryFilter, setSlabCategoryFilter] = useState<string>('All');
  const [visibleSlabsLimit, setVisibleSlabsLimit] = useState<number>(40);

  useEffect(() => {
    setVisibleSlabsLimit(40);
  }, [id, slabSearchQuery, slabCategoryFilter]);
  const [bulkUpdateSlabStages, { isLoading: isBulkUpdating }] = useBulkUpdateSlabStagesMutation();
  const [bulkDeleteSlabs, { isLoading: isBulkDeleting }] = useBulkDeleteSlabsMutation();

  const ALL_STAGES = ['Production', 'Polishing', 'Packing', 'Dispatch'];
  const activeColumns = ALL_STAGES;

  const handleApplyBulkStages = async () => {
    if (selectedSlabIds.length === 0) {
      setSnackbarMessage('Please select at least one slab.');
      return;
    }
    try {
      const cleanStages = Array.from(new Set(bulkStages.filter(s => s !== 'Polishing')));
      await bulkUpdateSlabStages({ 
        slabIds: selectedSlabIds, 
        requiredStages: cleanStages 
      }).unwrap();
      refetchSlabs();
      setSelectedSlabIds([]);
      setSnackbarMessage('Stages updated successfully in bulk!');
    } catch (err: any) {
      console.error(err);
      setSnackbarMessage('Error updating stages in bulk.');
    }
  };

  const handleBulkDeleteSlabs = async () => {
    if (selectedSlabIds.length === 0) {
      setSnackbarMessage('Please select at least one slab to delete.');
      return;
    }
    const confirmed = window.confirm(`Are you sure you want to delete ${selectedSlabIds.length} selected slab(s) and all their pieces? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      await bulkDeleteSlabs({ ids: selectedSlabIds }).unwrap();
      refetchSlabs();
      refetchProduction();
      refetch();
      setSelectedSlabIds([]);
      setSnackbarMessage(`Successfully deleted ${selectedSlabIds.length} slab(s).`);
    } catch (err: any) {
      console.error('Failed to bulk delete slabs:', err);
      const msg = err?.data?.message || err?.message || 'Error deleting slabs.';
      setSnackbarMessage(`Failed to delete slabs: ${msg}`);
    }
  };

  const handleStartAllWork = async () => {
    try {
      const pendingSlabs = projectSlabs?.filter((s: any) => s.status === 'pending') || [];
      if (pendingSlabs.length === 0) {
        setSnackbarMessage('No pending slabs to start.');
        return;
      }
      for (const slab of pendingSlabs) {
        await updateSlab({ id: slab.id, data: { status: 'active' } }).unwrap();
      }
      refetchSlabs();
      setSnackbarMessage(`Started work for ${pendingSlabs.length} slabs!`);
    } catch (error) {
      console.error(error);
      setSnackbarMessage('Error starting work.');
    }
  };

  const handleCreateSlab = async () => {
    try {
      await createSlab({ projectId: id, ...slabForm, status: 'active' }).unwrap();
      setSlabDialogOpen(false);
      setSlabForm({ name: '', size: '', cost: 0, inventoryId: '', requiredStages: ['Production'] });
      refetchSlabs();
      setSnackbarMessage('Slab added successfully!');
    } catch (error) {
      console.error(error);
      setSnackbarMessage('Failed to add slab.');
    }
  };

  const handleEditSlabClick = (slab: any) => {
    const targetSlab = (projectSlabs || []).find((s: any) => s.id === slab.id) || slab;
    if (slabHasCustomPieces(targetSlab)) {
      setBlockedEditSlab(targetSlab);
      return;
    }
    setEditingSlabId(slab.id);
    let length = '';
    let width = '';
    let thickness = '';
    let unit = defaultProjectUnit || 'inch';
    if (slab.size) {
      const dimsPart = (slab.size.split('|')[0].split('(')[0] || '').toLowerCase();
      const lMatch = slab.size.match(/(\d+(?:\.\d+)?)L/i);
      const wMatch = slab.size.match(/(\d+(?:\.\d+)?)W/i);
      const tMatch = slab.size.match(/\|\s*(\d+(?:\.\d+)?)\s*MM/i) || slab.size.match(/(\d+(?:\.\d+)?)\s*MM/i);
      if (lMatch) length = lMatch[1];
      if (wMatch) width = wMatch[1];
      if (tMatch) thickness = tMatch[1];
      if (dimsPart.includes('inch') || dimsPart.includes('"')) unit = 'inch';
      else if (dimsPart.includes('feet') || /\bft\b/.test(dimsPart) || dimsPart.includes("'") || dimsPart.includes('sq_ft') || dimsPart.includes('sqft')) unit = 'feet';
      else if (/\bmm\b/.test(dimsPart)) unit = 'mm';
      else unit = defaultProjectUnit || 'inch';
    }
    setEditSlabDims({ length, width, thickness, unit });
    setDefaultProjectUnit(unit);
    const cleanedStages = (slab.requiredStages && Array.isArray(slab.requiredStages) && slab.requiredStages.length > 0)
      ? slab.requiredStages.filter((s: string) => s !== 'Polishing')
      : ['Production'];
    setSlabForm({ 
      name: slab.name, 
      size: slab.size || '', 
      cost: slab.cost || 0, 
      inventoryId: slab.inventoryId || '',
      requiredStages: cleanedStages.length > 0 ? cleanedStages : ['Production']
    });
    setEditSlabDialogOpen(true);
  };

  const handleUpdateSlab = async () => {
    try {
      const targetSlab = (projectSlabs || []).find((s: any) => s.id === editingSlabId);
      if (slabHasCustomPieces(targetSlab)) {
        setBlockedEditSlab(targetSlab);
        setEditSlabDialogOpen(false);
        return;
      }

      const l = parseFloat(editSlabDims.length) || 0;
      const w = parseFloat(editSlabDims.width) || 0;
      const t = parseFloat(editSlabDims.thickness) || 0;
      const u = editSlabDims.unit || defaultProjectUnit || 'inch';
      setDefaultProjectUnit(u);
      const isFt = u === 'feet' || u === 'sq_ft';
      const isMM = u === 'mm';
      const unitLabel = isFt ? 'Feet' : (isMM ? 'MM' : 'Inch');
      const area = isFt ? l * w : isMM ? (l * w) / 92903.04 : (l * w) / 144;
      const roundedNewArea = Math.round(area * 100) / 100;

      const existingPiecesArea = getExistingPiecesAreaForSlab(targetSlab);
      if (existingPiecesArea > 0 && roundedNewArea > 0 && roundedNewArea + 0.01 < existingPiecesArea) {
        alert(
          `Cannot reduce slab size to ${roundedNewArea.toFixed(2)} Sq.Ft!\n` +
          `Inside pieces already have a total area of ${existingPiecesArea.toFixed(2)} Sq.Ft.\n` +
          `You can increase the slab size or keep it at least ${existingPiecesArea.toFixed(2)} Sq.Ft, but cannot make it smaller than its inside pieces.`
        );
        return;
      }

      const sizeFormatted = (l > 0 && w > 0)
        ? `${l}L x ${w}W ${unitLabel}${t ? ` | ${t}MM` : ''} (${area.toFixed(2)} Sq.Ft)`
        : (slabForm.size || '');

      const payload: any = {
        name: slabForm.name,
        size: sizeFormatted,
        cost: Number(slabForm.cost) || 0,
        requiredStages: (slabForm.requiredStages || ['Production']).filter((s: string) => s !== 'Polishing')
      };
      if (slabForm.inventoryId && slabForm.inventoryId.length === 24) {
        payload.inventoryId = slabForm.inventoryId;
      }
      await updateSlab({ id: editingSlabId as string, data: payload }).unwrap();
      if (id) localStorage.removeItem(`quoteProducts_${id}`);
      setEditSlabDialogOpen(false);
      setSlabForm({ name: '', size: '', cost: 0, inventoryId: '', requiredStages: ['Production'] });
      setEditingSlabId(null);
      refetchSlabs();
      refetch();
      setSnackbarMessage('Slab updated successfully!');
    } catch (error: any) {
      console.error('Failed to update slab:', error);
      const msg = error?.data?.message || error?.error || 'Failed to update slab.';
      setSnackbarMessage(`Failed to update slab: ${msg}`);
    }
  };



  const handleDeleteSlab = async (slabId: string) => {
    if (window.confirm("Delete this slab?")) {
      await deleteSlab(slabId).unwrap();
      refetchSlabs();
      refetchProduction();
      refetch();
    }
  };
  
  // Edit Drawing Dialog States
  const [isEditDrawingOpen, setIsEditDrawingOpen] = useState(false);
  const [editingDrawing, setEditingDrawing] = useState<any>(null);
  const [editDrawingTitle, setEditDrawingTitle] = useState('');
  const [editDrawingComments, setEditDrawingComments] = useState('');
  const [editDrawingFileUrl, setEditDrawingFileUrl] = useState('');

  const [deleteDrawing] = useDeleteDrawingMutation();
  const [updateDrawing] = useUpdateDrawingMutation();

  // Edit Dialog States
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    clientName: '',
    clientContact: '',
    enquirySource: '',
    location: '',
    description: '',
    createdAt: '',
    customerPhoto: ''
  });

  // Form states
  const [designFiles, setDesignFiles] = useState<{name: string, url: string, file?: File | Blob}[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [customerPhoto, setCustomerPhoto] = useState<string | null>(null);
  const [previewFileUrl, setPreviewFileUrl] = useState<string | null>(null);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProducts, setEditingProducts] = useState<Product[]>([]);
  const [cameraProductIndex, setCameraProductIndex] = useState<number | null>(null);
  const [reserveDialogOpen, setReserveDialogOpen] = useState(false);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<any>(null);
  const [reserveQty, setReserveQty] = useState('');
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [isCostDialogOpen, setIsCostDialogOpen] = useState(false);
  const [customCostName, setCustomCostName] = useState('');
  
  type Product = {
    id: string;
    slabId?: string;
    category: string;
    productName?: string;
    name?: string;
    unit: string;
    dimensionUnit?: string;
    length: number;
    width: number;
    breadth: number;
    thickness?: number;
    qty: number;
    rate: number;
    amount: number;
    sqft?: number;
    photo?: string;
  };
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(`quoteProducts_${id}`);
    return saved ? JSON.parse(saved) : [];
  });

  React.useEffect(() => {
    if (products && products.length > 0) {
      localStorage.setItem(`quoteProducts_${id}`, JSON.stringify(products));
    }
  }, [products, id]);

  const [activeCostProductId, setActiveCostProductId] = useState<string>('');
  const [isCategoryCostsDialogOpen, setIsCategoryCostsDialogOpen] = useState<boolean>(false);

  const getDefaultCosts = () => [
      { id: 'mat', name: 'Material Cost', amount: 0 },
      { id: 'cnc', name: 'CNC Cost', amount: 0 },
      { id: 'hc', name: 'Hand Carving Cost', amount: 0 },
      { id: 'inlay', name: 'Inlay Cost', amount: 0 },
      { id: 'polish', name: 'Polishing Cost', amount: 0 },
      { id: 'pack', name: 'Packing Cost', amount: 0 },
      { id: 'trans', name: 'Transport Cost', amount: 0 },
      { id: 'inst', name: 'Installation Cost', amount: 0 }
  ];

  const [quoteDetails, setQuoteDetails] = useState<Record<string, any[]>>(() => {
    const saved = localStorage.getItem(`quoteDraft_${id}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
          return { default: parsed };
      }
      if (parsed && typeof parsed === 'object') {
          if (parsed.materialCost !== undefined) {
             return { default: [
               { id: 'mat', name: 'Material Cost', amount: parsed.materialCost || 0 },
               { id: 'cnc', name: 'CNC Cost', amount: parsed.cncCost || 0 },
               { id: 'hc', name: 'Hand Carving Cost', amount: parsed.handCarvingCost || 0 },
               { id: 'inlay', name: 'Inlay Cost', amount: parsed.inlayCost || 0 },
               { id: 'polish', name: 'Polishing Cost', amount: parsed.polishingCost || 0 },
               { id: 'pack', name: 'Packing Cost', amount: parsed.packingCost || 0 },
               { id: 'trans', name: 'Transport Cost', amount: parsed.transportCost || 0 },
               { id: 'inst', name: 'Installation Cost', amount: parsed.installationCost || 0 }
             ]};
          }
          return parsed;
      }
    }
    return {};
  });

  React.useEffect(() => {
    localStorage.setItem(`quoteDraft_${id}`, JSON.stringify(quoteDetails));
  }, [quoteDetails, id]);

  const [advancePayment, setAdvancePayment] = useState(0);
  const [productionTab, setProductionTab] = useState(0);
  const [gstPercent, setGstPercent] = useState<number>(() => {
    const saved = localStorage.getItem(`gstPercentDraft_${id}`);
    return saved ? Number(saved) : 18;
  });

  React.useEffect(() => {
    localStorage.setItem(`gstPercentDraft_${id}`, gstPercent.toString());
  }, [gstPercent, id]);

  const [packageCostEnabled, setPackageCostEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(`quotePackageCostEnabled_${id}`);
    return saved !== null ? JSON.parse(saved) : false;
  });
  React.useEffect(() => {
    localStorage.setItem(`quotePackageCostEnabled_${id}`, JSON.stringify(packageCostEnabled));
  }, [packageCostEnabled, id]);

  const [transportCostEnabled, setTransportCostEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(`quoteTransportCostEnabled_${id}`);
    return saved !== null ? JSON.parse(saved) : false;
  });
  React.useEffect(() => {
    localStorage.setItem(`quoteTransportCostEnabled_${id}`, JSON.stringify(transportCostEnabled));
  }, [transportCostEnabled, id]);

  const [packageCost, setPackageCost] = useState<number>(() => {
    const saved = localStorage.getItem(`quotePackageCost_${id}`);
    return saved !== null ? Number(saved) : 0;
  });
  React.useEffect(() => {
    localStorage.setItem(`quotePackageCost_${id}`, packageCost.toString());
  }, [packageCost, id]);

  const [transportCost, setTransportCost] = useState<number>(() => {
    const saved = localStorage.getItem(`quoteTransportCost_${id}`);
    return saved !== null ? Number(saved) : 0;
  });
  React.useEffect(() => {
    localStorage.setItem(`quoteTransportCost_${id}`, transportCost.toString());
  }, [transportCost, id]);

  const [selectedTerms, setSelectedTerms] = useState<string[]>(() => {
    const saved = localStorage.getItem(`quoteTerms_${id}`);
    return saved ? JSON.parse(saved) : [];
  });
  React.useEffect(() => {
    localStorage.setItem(`quoteTerms_${id}`, JSON.stringify(selectedTerms));
  }, [selectedTerms, id]);

  const { data: categories = [] } = useGetCategoriesQuery();
  const [createCategory] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const { data: units = [] } = useGetUnitsQuery();
  const [createUnit] = useCreateUnitMutation();
  const [deleteUnit] = useDeleteUnitMutation();

  // Camera States
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const hasInitializedStep = useRef(false);

  const getStepIndex = (status: string) => {
    if (status === 'enquiry') return 0;
    if (status === 'design_sharing') return 1;
    if (status === 'quotation') return 2;
    if (status === 'advance_payment') return 3;
    if (status === 'shop_drawing') return 4;
    if (status === 'production' || status === 'material_planning' || status === 'work_order' || status === 'completed') return 5;
    return 0;
  };

  React.useEffect(() => {
    if (project) {
      if (!hasInitializedStep.current) {
        setActiveStep(getStepIndex(project.status));
        hasInitializedStep.current = true;
      }

      if (project.designFiles && project.designFiles.length > 0) {
        setDesignFiles(project.designFiles.map((url: string, i: number) => ({ name: `Design_${i+1}`, url })));
      }
      if (project.customerPhoto) {
        setCustomerPhoto(project.customerPhoto);
      }
      if (project.startDate) {
        setDesignFinalizedDate(new Date(project.startDate).toISOString().split('T')[0]);
      }
      if (project.invoices && project.invoices.length > 0) {
        const inv = project.invoices[0];
        setAdvancePayment(inv.advancePaid || 0);
        if (inv.paymentMethod) setPaymentMethod(inv.paymentMethod);
        if (inv.paymentDate) setPaymentDate(new Date(inv.paymentDate).toISOString().split('T')[0]);
      }

      // Synchronize quotation products from database and slabs
      const latestQuote = project.quotations?.[0];
      const rawQuoteProducts: any[] = Array.isArray(latestQuote?.products) && latestQuote.products.length > 0
        ? latestQuote.products
        : (Array.isArray(project.products) ? project.products : []);

      const slabsSource: any[] = (projectSlabs && projectSlabs.length > 0)
        ? projectSlabs
        : (Array.isArray(project.slabs) ? project.slabs : []);

      const mergedProducts: Product[] = rawQuoteProducts.map((qp: any, idx: number) => ({
        id: qp.id || qp.slabId || `prod_${idx}`,
        slabId: qp.slabId || qp.id,
        category: qp.category || qp.productName || qp.name || 'Product',
        productName: qp.productName || qp.category || qp.name || 'Product',
        name: qp.name || qp.category || qp.productName || 'Product',
        unit: qp.unit || 'pieces',
        dimensionUnit: qp.dimensionUnit || 'inch',
        length: Number(qp.length) || 0,
        width: Number(qp.width) || 0,
        breadth: Number(qp.breadth ?? qp.thickness) || 0,
        thickness: Number(qp.thickness ?? qp.breadth) || 0,
        qty: Math.max(1, Number(qp.qty) || 1),
        rate: Number(qp.rate) || 0,
        amount: Number(qp.amount) || 0,
        sqft: Number(qp.sqft) || 0,
        ...(qp.photo ? { photo: qp.photo } : {})
      }));

      if (slabsSource.length > 0) {
        slabsSource.forEach((slab: any) => {
          const sName = (slab.name || '').trim();
          if (!sName) return;
          const sId = slab.id;

          let l = 0, w = 0, t = 0;
          let dimUnit = 'inch';
          if (slab.size) {
            const rawSize = String(slab.size);
            const dimsPart = (rawSize.split('|')[0].split('(')[0] || '').toLowerCase();
            const lMatch = rawSize.match(/(\d+(?:\.\d+)?)\s*L/i) || dimsPart.match(/(\d+(?:\.\d+)?)/);
            const wMatch = rawSize.match(/(\d+(?:\.\d+)?)\s*W/i) || dimsPart.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
            const tMatch = rawSize.match(/\|\s*(\d+(?:\.\d+)?)\s*MM/i) || rawSize.match(/(\d+(?:\.\d+)?)\s*MM/i);
            if (lMatch) l = parseFloat(lMatch[1]) || 0;
            if (wMatch) w = parseFloat(wMatch[1]) || 0;
            if (tMatch) t = parseFloat(tMatch[1]) || 0;
            if (dimsPart.includes('inch') || dimsPart.includes('"')) dimUnit = 'inch';
            else if (dimsPart.includes('feet') || /\bft\b/.test(dimsPart) || dimsPart.includes('sq')) dimUnit = 'sq_ft';
            else if (/\bmm\b/.test(dimsPart)) dimUnit = 'mm';
            else dimUnit = 'inch';
          }

          const existingIdx = mergedProducts.findIndex((p) => {
            const pNameNorm = (p.category || p.productName || p.name || '').trim().toLowerCase();
            const sNameNorm = sName.toLowerCase();
            if (p.id === sId || p.slabId === sId || pNameNorm === sNameNorm) return true;
            if ((p.qty || 1) > 1 && sNameNorm.startsWith(pNameNorm + ' ')) return true;
            return false;
          });

          if (existingIdx === -1) {
            const isFt = dimUnit === 'sq_ft' || dimUnit === 'feet';
            const isMM = dimUnit === 'mm';
            const sqft = isFt ? l * w : (isMM ? (l * w) / 92903.04 : (l * w) / 144);
            const defaultUnitFromSlab = dimUnit === 'sq_ft' ? 'Sq. Ft' : dimUnit;
            mergedProducts.push({
              id: sId,
              slabId: sId,
              category: sName,
              productName: sName,
              name: sName,
              unit: defaultUnitFromSlab,
              dimensionUnit: dimUnit,
              length: l,
              width: w,
              breadth: t,
              thickness: t,
              qty: 1,
              rate: 0,
              amount: 0,
              sqft: Number(sqft.toFixed(2))
            });
          } else if ((mergedProducts[existingIdx].qty || 1) === 1) {
            const ep = mergedProducts[existingIdx];
            const defaultUnitFromSlab = dimUnit === 'sq_ft' ? 'Sq. Ft' : dimUnit;
            const cleanUnit = (ep.unit && ep.unit.toLowerCase() !== 'pieces' && ep.unit.toLowerCase() !== 'piece' && ep.unit.toLowerCase() !== 'pcs')
              ? ep.unit
              : defaultUnitFromSlab;
            mergedProducts[existingIdx] = {
              ...ep,
              id: sId || ep.id,
              slabId: sId || ep.slabId,
              category: sName || ep.category,
              productName: sName || ep.productName,
              name: sName || ep.name,
              unit: cleanUnit,
              length: l || ep.length,
              width: w || ep.width,
              breadth: t || ep.breadth,
              thickness: t || ep.thickness,
              dimensionUnit: dimUnit || ep.dimensionUnit
            };
          }
        });
      }

      if (mergedProducts.length > 0) {
        setProducts(mergedProducts);
      }

      if (latestQuote) {
        const isPastQuotation = getStepIndex(project.status) > 2;
        const savedDraftStr = localStorage.getItem(`quoteDraft_${id}`);
        const savedDraft = savedDraftStr ? JSON.parse(savedDraftStr) : null;

        if (isPastQuotation || !savedDraft) {
          if (latestQuote.additionalCosts && typeof latestQuote.additionalCosts === 'object') {
            if (Array.isArray(latestQuote.additionalCosts)) {
               setQuoteDetails({ default: latestQuote.additionalCosts });
            } else if ((latestQuote.additionalCosts as any).materialCost !== undefined) {
               setQuoteDetails({ default: [
                 { id: 'mat', name: 'Material Cost', amount: (latestQuote.additionalCosts as any).materialCost || 0 },
                 { id: 'cnc', name: 'CNC Cost', amount: (latestQuote.additionalCosts as any).cncCost || 0 },
                 { id: 'hc', name: 'Hand Carving Cost', amount: (latestQuote.additionalCosts as any).handCarvingCost || 0 },
                 { id: 'inlay', name: 'Inlay Cost', amount: (latestQuote.additionalCosts as any).inlayCost || 0 },
                 { id: 'polish', name: 'Polishing Cost', amount: (latestQuote.additionalCosts as any).polishingCost || 0 },
                 { id: 'pack', name: 'Packing Cost', amount: (latestQuote.additionalCosts as any).packingCost || 0 },
                 { id: 'trans', name: 'Transport Cost', amount: (latestQuote.additionalCosts as any).transportCost || 0 },
                 { id: 'inst', name: 'Installation Cost', amount: (latestQuote.additionalCosts as any).installationCost || 0 }
               ]});
            } else {
               setQuoteDetails(latestQuote.additionalCosts as any);
            }
          } else {
            setQuoteDetails({});
          }
        }

        // Terms
        if (latestQuote.terms && Array.isArray(latestQuote.terms) && latestQuote.terms.length > 0) {
          const savedTermsStr = localStorage.getItem(`quoteTerms_${id}`);
          const savedTerms = savedTermsStr ? JSON.parse(savedTermsStr) : null;
          if (isPastQuotation || !savedTerms || savedTerms.length === 0) {
            setSelectedTerms(latestQuote.terms);
          }
        }

        // Load global costs (Packaging, Transport, GST) from saved quotation
        const gc = (latestQuote as any).globalCosts;
        if (gc) {
          if (gc.packageCostEnabled !== undefined) setPackageCostEnabled(Boolean(gc.packageCostEnabled));
          if (gc.packageCost !== undefined) setPackageCost(Number(gc.packageCost) || 0);
          if (gc.transportCostEnabled !== undefined) setTransportCostEnabled(Boolean(gc.transportCostEnabled));
          if (gc.transportCost !== undefined) setTransportCost(Number(gc.transportCost) || 0);
          if (gc.gstPercent !== undefined) setGstPercent(Number(gc.gstPercent));
        }
      }
    }
  }, [project, projectSlabs, id]);

  // Clean up camera stream when dialog closes or component unmounts
  React.useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async (purpose: 'drawing' | 'clientPhoto' = 'drawing') => {
    setCameraPurpose(purpose);
    setIsCameraOpen(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setSnackbarMessage("Could not access camera. Please check permissions.");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(async (blob) => {
          if (blob) {
            const fileName = `Captured_Photo_${new Date().getTime()}.jpg`;
            const file = new File([blob], fileName, { type: 'image/jpeg' });
            stopCamera();
            
            setIsUploading(true);
            const formData = new FormData();
            formData.append('files', file);
            try {
              const res = await uploadFiles(formData).unwrap();
              if (res.success && res.urls.length > 0) {
                const url = res.urls[0];
                if (cameraPurpose === 'clientPhoto') {
                  setEditFormData(prev => {
                    const photos = prev.customerPhoto ? prev.customerPhoto.split(',').filter(Boolean) : [];
                    return { ...prev, customerPhoto: [...photos, url].join(',') };
                  });
                  setSnackbarMessage('Client photo captured successfully!');
                } else if (cameraPurpose === 'productPhoto') {
                  if (cameraProductIndex !== null) {
                    const ep = editingProducts[cameraProductIndex];
                    const existing = ep.photo ? ep.photo.split(',').filter(Boolean) : [];
                    handleUpdateEditingProduct(cameraProductIndex, 'photo', [...existing, url].join(','));
                    setCameraProductIndex(null);
                  }
                  setSnackbarMessage('Product design photo captured successfully!');
                } else {
                  const currentStepVal = viewingStepOverride !== null ? viewingStepOverride : activeStep;
                  const type = currentStepVal === 1 ? 'Reference Design' : 'Shop Drawing';
                  const title = currentStepVal === 1 ? 'Reference Design Photo' : 'Shop Drawing Photo';
                  await addDrawing({ projectId: id, title, type, fileUrl: url }).unwrap();
                  setSnackbarMessage('Drawing photo captured successfully!');
                  refetchDrawings();
                }
              }
            } catch (err) {
              console.error(err);
              setSnackbarMessage('Upload failed');
            } finally {
              setIsUploading(false);
            }
          }
        }, 'image/jpeg');
      }
    }
  };



  const calculateAmount = (p: Product) => {
    let amount = 0;
    const lengthDec = p.length || 0;
    const widthDec = p.width || 0;
    const breadthDec = p.breadth || 1; // Default to 1 if breadth is 0
    const qtyDec = p.qty || 1; // 0 pe bhi 1 calculate hoga, as requested
    const unitSafe = (p.unit || '').toLowerCase().trim();

    if (unitSafe.includes('inch')) {
      amount = ((lengthDec * widthDec) / 144) * qtyDec * p.rate;
    } else if (unitSafe === 'mm') {
      // (L * W) / 92903.04 gives exact Sq.Ft. Often industry uses this for Sq.Ft pricing.
      amount = ((lengthDec * widthDec) / 92903.04) * qtyDec * p.rate;
    } else if (unitSafe === 'pieces' || unitSafe === 'piece' || unitSafe === 'pcs') {
      amount = qtyDec * p.rate;
    } else {
      amount = lengthDec * widthDec * qtyDec * p.rate;
    }
    return Math.round(amount);
  };

  const handleAddProduct = () => {
    setEditingProducts([{
      id: Date.now().toString(),
      category: '',
      unit: 'pieces',
      dimensionUnit: defaultProjectUnit || 'inch',
      length: 0,
      width: 0,
      breadth: 0,
      qty: 1, rate: 0, amount: 0
    }]);
    setIsProductDialogOpen(true);
  };

  const handleEditProduct = (p: Product) => {
    setEditingProducts([p]);
    setIsProductDialogOpen(true);
  };

  const handleUpdateEditingProduct = (index: number, field: string, value: any) => {
    const updatedArray = [...editingProducts];
    const updated = { ...updatedArray[index], [field]: value };
    updated.amount = calculateAmount(updated);
    updatedArray[index] = updated;
    setEditingProducts(updatedArray);
  };

  const handleAddNewRow = () => {
    const prevUnit = editingProducts[0]?.dimensionUnit || defaultProjectUnit || 'inch';
    setEditingProducts([...editingProducts, {
      id: Date.now().toString() + Math.random().toString(),
      category: '',
      unit: 'pieces',
      dimensionUnit: prevUnit,
      length: 0,
      width: 0,
      breadth: 0,
      qty: 1, rate: 0, amount: 0
    }]);
  };

  const handleRemoveRow = (index: number) => {
    setEditingProducts(editingProducts.filter((_, i) => i !== index));
  };

  const persistProductsToQuotation = async (newProducts: Product[]) => {
    try {
      if (id) {
        localStorage.setItem(`quoteProducts_${id}`, JSON.stringify(newProducts));
      }
      let existingQuoteId = project?.quotations?.[0]?.id;
      if (existingQuoteId && String(existingQuoteId).startsWith('temp_quote_')) {
        existingQuoteId = undefined;
      }

      if (!existingQuoteId) {
        try {
          const token = sessionStorage.getItem('token') || localStorage.getItem('token');
          const r = await fetch(`/api/quotations/project/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
          if (r.ok) {
            const list = await r.json();
            const realQuote = Array.isArray(list) ? list.find((q: any) => q.id && !String(q.id).startsWith('temp_quote_')) : null;
            if (realQuote) {
              existingQuoteId = realQuote.id;
            }
          }
        } catch (e) {
          console.warn('Could not check quotations by project', e);
        }
      }

      if (existingQuoteId) {
        await updateQuotation({ id: existingQuoteId, data: { products: newProducts } }).unwrap();
      } else {
        await createQuotation({
          projectId: id,
          products: newProducts,
          additionalCosts: quoteDetails,
          terms: selectedTerms,
          globalCosts: {
            packageCostEnabled,
            packageCost,
            transportCostEnabled,
            transportCost,
            gstPercent
          },
          status: 'approved'
        }).unwrap();
      }

      await syncSlabs(id as string).unwrap().catch(() => {});
      refetchSlabs();
      refetch();
    } catch (e) {
      console.error('Failed to persist products to quotation:', e);
    }
  };

  const handleSaveProducts = async () => {
    for (const ep of editingProducts) {
      const l = parseFloat(ep.length as any) || 0;
      const w = parseFloat(ep.width as any) || 0;
      const u = (ep.unit || '').toLowerCase().trim();
      const isPieces = u === 'pieces' || u === 'piece' || u === 'pcs' || !u;
      const dimU = (isPieces ? ((ep as any).dimensionUnit || 'inch') : u).toLowerCase().trim();
      const isFt = dimU === 'sq_ft' || dimU === 'feet' || dimU === 'ft' || dimU.includes('sq');
      const isMM = dimU === 'mm' || dimU.includes('millimeter');
      const singleSlabSqFt = Math.round((isFt ? (l * w) : isMM ? ((l * w) / 92903.04) : ((l * w) / 144)) * 100) / 100;
      ep.sqft = singleSlabSqFt;

      const baseEpName = String(ep.category || ep.productName || ep.name || '').replace(/\s+\d+(\.\d+)?$/, '').trim().toLowerCase();
      const matchedSlab = (projectSlabs || []).find((s: any) => {
        const sName = String(s.name || '').trim().toLowerCase();
        const baseSName = sName.replace(/\s+\d+(\.\d+)?$/, '').trim();
        return (
          s.id === ep.id || s.id === (ep as any).slabId ||
          sName === String(ep.category || ep.productName || ep.name || '').trim().toLowerCase() ||
          (baseEpName && (baseSName === baseEpName || sName.startsWith(baseEpName)))
        );
      });
      if (matchedSlab) {
        const existingPiecesArea = getExistingPiecesAreaForSlab(matchedSlab);
        const qty = Math.max(1, Number(ep.qty) || 1);
        const totalEpArea = singleSlabSqFt * qty;
        // Only warn if both single piece AND total area are below inside pieces
        if (existingPiecesArea > 0 && singleSlabSqFt > 0 && singleSlabSqFt + 0.05 < existingPiecesArea && totalEpArea + 0.05 < existingPiecesArea) {
          const proceed = window.confirm(
            `Notice for "${matchedSlab.name}":\n` +
            `Existing inside pieces total ${existingPiecesArea.toFixed(2)} Sq.Ft.\n` +
            `New size is ${singleSlabSqFt.toFixed(2)} Sq.Ft (Total for ${qty} pcs: ${totalEpArea.toFixed(2)} Sq.Ft).\n\n` +
            `Do you want to save anyway?`
          );
          if (!proceed) return;
        }
      }
    }
    let newProducts = [...products];
    editingProducts.forEach(ep => {
      const existingIdx = newProducts.findIndex(p => p.id === ep.id);
      if (existingIdx >= 0) {
        newProducts[existingIdx] = ep;
      } else {
        newProducts.push(ep);
      }
    });
    setProducts(newProducts);
    setIsProductDialogOpen(false);
    setEditingProducts([]);

    await persistProductsToQuotation(newProducts);
    setSnackbarMessage('Product saved & synced with Work Order!');
  };

  const handleRemoveProduct = async (prodId: string) => {
    const newProducts = products.filter(p => p.id !== prodId);
    setProducts(newProducts);
    await persistProductsToQuotation(newProducts);
    setSnackbarMessage('Product removed & synced with Work Order!');
  };

  const handleNextStage = async (newStatus: string) => {
    try {
      await updateProject({ id: id as string, data: { status: newStatus } }).unwrap();
      setActiveStep(getStepIndex(newStatus));
    } catch (err) {
      console.error(err);
    }
  };

  const handleFreezeDesign = async () => {
    try {
      setIsUploading(true);
      await updateProject({ 
        id: id as string, 
        data: { 
          status: 'quotation', 
          startDate: designFinalizedDate ? new Date(designFinalizedDate).toISOString() : null 
        } 
      }).unwrap();
      setActiveStep(getStepIndex('quotation'));
      setViewingStepOverride(null);
    } catch (err) {
      console.error("Failed to proceed to costing", err);
      setSnackbarMessage("Error saving data before proceeding.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveWholeQuotation = async () => {
    try {
      if (id) {
        localStorage.setItem(`quoteProducts_${id}`, JSON.stringify(products));
        localStorage.setItem(`quoteDraft_${id}`, JSON.stringify(quoteDetails));
        localStorage.setItem(`quoteTerms_${id}`, JSON.stringify(selectedTerms));
        localStorage.setItem(`quotePackageCostEnabled_${id}`, JSON.stringify(packageCostEnabled));
        localStorage.setItem(`quotePackageCost_${id}`, packageCost.toString());
        localStorage.setItem(`quoteTransportCostEnabled_${id}`, JSON.stringify(transportCostEnabled));
        localStorage.setItem(`quoteTransportCost_${id}`, transportCost.toString());
        localStorage.setItem(`gstPercentDraft_${id}`, gstPercent.toString());
      }

      const payload = {
        projectId: id,
        products,
        additionalCosts: quoteDetails,
        terms: selectedTerms,
        globalCosts: {
          packageCostEnabled,
          packageCost,
          transportCostEnabled,
          transportCost,
          gstPercent
        }
      };

      let existingQuoteId = project?.quotations?.[0]?.id;
      if (existingQuoteId && String(existingQuoteId).startsWith('temp_quote_')) {
        existingQuoteId = undefined;
      }

      if (!existingQuoteId) {
        try {
          const token = sessionStorage.getItem('token') || localStorage.getItem('token');
          const r = await fetch(`/api/quotations/project/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
          if (r.ok) {
            const list = await r.json();
            const realQuote = Array.isArray(list) ? list.find((q: any) => q.id && !String(q.id).startsWith('temp_quote_')) : null;
            if (realQuote) {
              existingQuoteId = realQuote.id;
            }
          }
        } catch (e) {
          console.warn('Could not check quotations by project', e);
        }
      }

      if (existingQuoteId) {
        await updateQuotation({ id: existingQuoteId, data: payload }).unwrap();
      } else {
        await createQuotation(payload).unwrap();
      }

      try {
        await syncSlabs(id as string).unwrap();
        refetchSlabs();
      } catch (e) {
        // optional sync
      }
      refetch();

      setSnackbarMessage('Quotation & all costing details saved successfully!');
    } catch (err: any) {
      console.error('Failed to save quotation:', err);
      setSnackbarMessage('Failed to save quotation: ' + (err?.data?.message || err?.message || 'Error'));
    }
  };

  const handleCreateQuotation = async () => {
    try {
      await handleSaveWholeQuotation();
      await handleNextStage('advance_payment');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdvancePayment = async () => {
    try {
      const productsTotal = products.reduce((acc, p) => acc + p.amount, 0);
      const additionalTotal = Array.isArray(quoteDetails)
        ? quoteDetails.reduce((sum, item) => sum + Number(item.amount || 0), 0)
        : 0;
      const totalAmount = productsTotal + additionalTotal;

      await createInvoice({ 
        projectId: id, 
        totalAmount, 
        advancePaid: advancePayment, 
        paymentMethod,
        paymentDate: paymentDate ? new Date(paymentDate).toISOString() : null,
        dueDate: paymentDate ? new Date(paymentDate).toISOString() : null
      }).unwrap();
      
      await handleNextStage('shop_drawing');
      setViewingStepOverride(null);
      setSnackbarMessage("Payment recorded! Proceeding to Active Work Orders.");
      navigate('/crm');
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditDrawingClick = (drawing: any) => {
    setEditingDrawing(drawing);
    setEditDrawingTitle(drawing.title || '');
    setEditDrawingComments(drawing.comments || '');
    setEditDrawingFileUrl(drawing.fileUrl || '');
    setIsEditDrawingOpen(true);
  };

  const handleSaveDrawingEdit = async () => {
    try {
      setIsUploading(true);
      await updateDrawing({
        id: editingDrawing.id,
        projectId: id as string,
        body: { 
          title: editDrawingTitle, 
          comments: editDrawingComments,
          fileUrl: editDrawingFileUrl || editingDrawing.fileUrl
        }
      }).unwrap();
      setIsEditDrawingOpen(false);
      refetchDrawings();
      setSnackbarMessage('Drawing updated successfully!');
    } catch (err) {
      console.error(err);
      setSnackbarMessage('Failed to update drawing');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDrawingClick = async (drawingId: string) => {
    if (window.confirm("Are you sure you want to delete this drawing?")) {
      try {
        await deleteDrawing({ id: drawingId, projectId: id as string }).unwrap();
        refetchDrawings();
        setSnackbarMessage('Drawing deleted successfully!');
      } catch (err) {
        console.error(err);
        setSnackbarMessage('Failed to delete drawing');
      }
    }
  };

  const handleDownloadFile = async (url: string, filename?: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      const ext = url.split('.').pop()?.split('?')[0] || 'jpg';
      const safeName = filename ? `${filename.replace(/[^a-zA-Z0-9_-]/g, '_')}.${ext}` : (url.split('/').pop()?.split('?')[0] || `download.${ext}`);
      link.download = safeName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, '_blank');
    }
  };

  const handleDownloadReceipt = () => {
    generateReceiptPDF(project, advancePayment);
  };

  const handleDownloadWorkOrder = () => {
    generateWorkOrderPDF(project, advancePayment);
  };

  if (isLoading) return <Typography sx={{ p: 4 }}>Loading Project Details...</Typography>;
  if (!project) return <Typography sx={{ p: 4 }}>Project not found.</Typography>;

  const isProjectActive = project ? ['shop_drawing', 'material_planning', 'production', 'work_order', 'completed'].includes(project.status) : false;
  const currentSteps = isCrmView ? crmSteps : projectSteps;
  const displayActiveStep = isCrmView
    ? (activeStep < 4 ? activeStep : 4)
    : (activeStep >= 4 ? activeStep - 4 : 0);
  
  // In Active Work Orders, stepToRender MUST ALWAYS be >= 4 (Shop Drawing, Material Planning, Production Pipeline)
  const stepToRender = isCrmView
    ? (viewingStepOverride !== null ? Math.min(3, viewingStepOverride) : Math.min(3, activeStep))
    : (viewingStepOverride !== null && viewingStepOverride >= 4 ? viewingStepOverride : Math.max(4, activeStep));

  const handleReturnToActive = () => {
    setViewingStepOverride(null);
    if (isProjectActive) {
      const savedWOView = id ? sessionStorage.getItem(`lastWOView_${id}`) : null;
      const targetView = savedWOView !== null ? parseInt(savedWOView, 10) : (activeStep >= 4 ? activeStep : 5);
      navigate(`/projects/${id}?view=${targetView}`, { replace: true });
    } else {
      navigate(`/crm/${id}`, { replace: true });
    }
  };

  const handleGoBackStep = () => {
    if (viewingStepOverride !== null || location.search.includes('view=')) {
      handleReturnToActive();
      return;
    }
    if (isCrmView && isProjectActive) {
      const savedWOView = id ? sessionStorage.getItem(`lastWOView_${id}`) : null;
      const targetView = savedWOView !== null ? parseInt(savedWOView, 10) : (activeStep >= 4 ? activeStep : 5);
      navigate(`/projects/${id}?view=${targetView}`, { replace: true });
      return;
    }
    if (isCrmView) {
      navigate('/crm');
    } else {
      navigate('/projects');
    }
  };

  return (
    <Box sx={{ width: '100%', px: { xs: 0, sm: 0.5, md: 1 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={handleGoBackStep} 
          sx={{ 
            color: 'text.secondary', 
            fontWeight: 700, 
            '&:hover': { color: 'primary.main', bgcolor: 'transparent' } 
          }}
          disableRipple
        >
          {viewingStepOverride !== null || location.search.includes('view=') || (isCrmView && isProjectActive)
            ? (isProjectActive ? 'Back to Active Work Order' : 'Back to Current Enquiry Stage')
            : (isCrmView ? 'Back to Enquiries Pipeline' : 'Back to Work Orders List')}
        </Button>
        {isCrmView && hasCrmAccess && (
          <IconButton 
            onClick={() => navigate('/crm')} 
            title="Back to Enquiries Pipeline"
            sx={{ bgcolor: '#FFFDF5', color: '#B38B36', border: '1px solid #E8E1D5', '&:hover': { bgcolor: '#F0E6D2' } }}
          >
            <FilterListIcon />
          </IconButton>
        )}
      </Box>

      
      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', lg: 'row' }, alignItems: 'flex-start', width: '100%' }}>
        {/* LEFT MAIN COLUMN */}
        <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
          {/* CONTENT AREA */}
          <Box sx={{ minHeight: 400 }}>
            
            {/* VIEWING OVERRIDE WARNING BANNER */}
            {((viewingStepOverride !== null && isProjectActive) || (isCrmView && isProjectActive)) && (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                flexWrap: 'wrap',
                gap: 1.5,
                p: { xs: 1.75, sm: 2.5 }, 
                mb: { xs: 2.5, sm: 4 }, 
                bgcolor: '#FFF9E6', 
                border: '1.5px solid #FFD54F', 
                borderRadius: 3,
                boxShadow: '0 4px 15px rgba(255, 179, 0, 0.08)'
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <InfoIcon sx={{ color: '#B38B36', fontSize: '1.75rem' }} />
                  <Typography variant="body1" color="text.primary" fontWeight="600">
                    {isCrmView 
                      ? <>You are viewing a past CRM stage: <span style={{ color: '#B38B36', fontWeight: '800' }}>{crmSteps[stepToRender] || crmSteps[0]}</span></>
                      : <>You are viewing a past stage: <span style={{ color: '#B38B36', fontWeight: '800' }}>{steps[stepToRender] || steps[4]}</span></>
                    }
                  </Typography>
                </Box>
                <Button 
                  variant="contained" 
                  size="medium" 
                  onClick={handleReturnToActive}
                  sx={{ 
                    bgcolor: '#B38B36', 
                    color: '#fff', 
                    '&:hover': { bgcolor: '#936F28' }, 
                    borderRadius: 2, 
                    textTransform: 'none', 
                    fontWeight: 'bold',
                    px: 3,
                    boxShadow: '0 2px 8px rgba(179, 139, 54, 0.2)'
                  }}
                >
                  Back to Active Work Order
                </Button>
              </Box>
            )}
            
            {/* STEP 0: ENQUIRY DETAILS */}
            {stepToRender === 0 && (
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 3, md: 4.5 },
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: { xs: 3, sm: 4 },
                  boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)'
                }}
              >
                {/* Header Strip */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5, flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.3px', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                        Enquiry & Client Intake
                      </Typography>
                      <Chip
                        label="CRM Stage 1"
                        size="small"
                        sx={{
                          bgcolor: '#FFF4E5',
                          color: '#B38B36',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          border: '1px solid #FFE0B2',
                          borderRadius: '6px'
                        }}
                      />
                    </Box>
                    <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5, fontWeight: 500 }}>
                      Initial client discovery, communication coordinates, and design scope.
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    startIcon={<EditIcon sx={{ fontSize: '18px !important' }} />}
                    onClick={() => {
                      setEditFormData({
                        name: project.name || '',
                        clientName: project.clientName || '',
                        clientContact: project.clientContact || '',
                        enquirySource: project.enquirySource || '',
                        location: project.location || '',
                        description: project.description || '',
                        createdAt: project.createdAt ? new Date(project.createdAt).toISOString().split('T')[0] : '',
                        customerPhoto: project.customerPhoto || ''
                      });
                      setIsEditDialogOpen(true);
                    }}
                    sx={{
                      borderRadius: 2.5,
                      borderColor: '#CBD5E1',
                      color: '#1E293B',
                      fontWeight: 700,
                      textTransform: 'none',
                      px: 2.5,
                      py: 0.9,
                      '&:hover': { borderColor: '#B38B36', bgcolor: '#FFFDF5' }
                    }}
                  >
                    Edit Details
                  </Button>
                </Box>

                {/* 4 Executive KPI Info Cards */}
                <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
                  {/* Card 1: Client Profile */}
                  <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <Card
                      elevation={0}
                      sx={{
                        p: 2.5,
                        borderRadius: 3,
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                          <Avatar sx={{ width: 28, height: 28, bgcolor: '#EEF2FF', color: '#6366F1' }}>
                            <PersonRoundedIcon sx={{ fontSize: 16 }} />
                          </Avatar>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Client Name
                          </Typography>
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.2, mb: 1 }}>
                          {project.clientName || 'Unnamed Client'}
                        </Typography>
                      </Box>
                      
                      {project.clientContact ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                          <Chip
                            icon={<CallRoundedIcon sx={{ fontSize: '14px !important', color: '#0284C7 !important' }} />}
                            label={project.clientContact}
                            size="small"
                            component="a"
                            href={`tel:${project.clientContact}`}
                            clickable
                            sx={{
                              bgcolor: '#F0F9FF',
                              color: '#0284C7',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              border: '1px solid #BAE6FD',
                              borderRadius: 1.5
                            }}
                          />
                          <IconButton
                            size="small"
                            component="a"
                            href={`https://wa.me/${project.clientContact.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            sx={{
                              bgcolor: '#DCFCE7',
                              color: '#16A34A',
                              width: 28,
                              height: 28,
                              border: '1px solid #86EFAC',
                              '&:hover': { bgcolor: '#BBF7D0' }
                            }}
                          >
                            <WhatsAppIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      ) : (
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>No contact provided</Typography>
                      )}
                    </Card>
                  </Grid>

                  {/* Card 2: Project Identification */}
                  <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <Card
                      elevation={0}
                      sx={{
                        p: 2.5,
                        borderRadius: 3,
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                          <Avatar sx={{ width: 28, height: 28, bgcolor: '#FFF4E5', color: '#B38B36' }}>
                            <LayersRoundedIcon sx={{ fontSize: 16 }} />
                          </Avatar>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Project ID & Title
                          </Typography>
                        </Box>
                        <Chip
                          label={project.projectId}
                          size="small"
                          sx={{
                            bgcolor: '#1E293B',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.75rem',
                            mb: 1,
                            borderRadius: 1.5
                          }}
                        />
                        <Typography variant="body1" sx={{ fontWeight: 700, color: '#1E293B' }}>
                          {project.name}
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, mt: 1 }}>
                        Status: <span style={{ color: '#B38B36', textTransform: 'capitalize' }}>{project.status?.replace('_', ' ')}</span>
                      </Typography>
                    </Card>
                  </Grid>

                  {/* Card 3: Source & Timeline */}
                  <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <Card
                      elevation={0}
                      sx={{
                        p: 2.5,
                        borderRadius: 3,
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                          <Avatar sx={{ width: 28, height: 28, bgcolor: '#ECFDF5', color: '#059669' }}>
                            <CalendarMonthRoundedIcon sx={{ fontSize: 16 }} />
                          </Avatar>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Source & Date
                          </Typography>
                        </Box>
                        <Box sx={{ mb: 1 }}>
                          <Chip
                            icon={<LocalOfferRoundedIcon sx={{ fontSize: '13px !important' }} />}
                            label={project.enquirySource || 'Direct Enquiry'}
                            size="small"
                            sx={{
                              bgcolor: '#F1F5F9',
                              color: '#475569',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              borderRadius: 1.5
                            }}
                          />
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                          {new Date(project.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Logged in CRM</Typography>
                    </Card>
                  </Grid>

                  {/* Card 4: Location & Handled By */}
                  <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <Card
                      elevation={0}
                      sx={{
                        p: 2.5,
                        borderRadius: 3,
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                          <Avatar sx={{ width: 28, height: 28, bgcolor: '#FEF2F2', color: '#DC2626' }}>
                            <LocationOnRoundedIcon sx={{ fontSize: 16 }} />
                          </Avatar>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Site Location & Owner
                          </Typography>
                        </Box>
                        <Typography variant="body1" sx={{ fontWeight: 800, color: '#1E293B', mb: 0.5 }}>
                          {project.location || 'Site Location Not Specified'}
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                        Handler: <span style={{ color: '#1E293B' }}>{project.clientHandle || project.assignedTo?.name || 'Unassigned'}</span>
                      </Typography>
                    </Card>
                  </Grid>
                </Grid>

                {/* Client Inspiration Photos */}
                {project.customerPhoto && (
                  <Box sx={{ mb: 3.5, p: 2.5, bgcolor: '#F8FAFC', borderRadius: 3, border: '1px solid #E2E8F0' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CollectionsRoundedIcon sx={{ fontSize: 18, color: '#B38B36' }} />
                      Client Inspiration Photos
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                      {project.customerPhoto.split(',').filter(Boolean).map((photoUrl: string, idx: number) => (
                        <Box
                          key={idx}
                          onClick={() => setPreviewFileUrl(photoUrl)}
                          sx={{
                            position: 'relative',
                            width: 100,
                            height: 100,
                            borderRadius: 2.5,
                            overflow: 'hidden',
                            border: '1.5px solid #E2E8F0',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              transform: 'scale(1.04)',
                              borderColor: '#B38B36',
                              boxShadow: '0 6px 16px rgba(0,0,0,0.1)'
                            }
                          }}
                        >
                          <img src={photoUrl} alt={`Photo ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <Box
                            sx={{
                              position: 'absolute',
                              inset: 0,
                              bgcolor: 'rgba(0,0,0,0.25)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              opacity: 0,
                              transition: 'opacity 0.2s',
                              '&:hover': { opacity: 1 }
                            }}
                          >
                            <ZoomInRoundedIcon sx={{ color: '#FFFFFF', fontSize: 24 }} />
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}

                {/* Scope of Work & Requirements */}
                <Box sx={{ mb: 4, p: 3, bgcolor: '#FFFDF5', borderRadius: 3, border: '1px solid #FFE0B2', borderLeft: '4px solid #C89F5A' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#B38B36', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}>
                    Requirements / Scope of Work
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                    {project.description || 'No specific requirement description recorded during intake.'}
                  </Typography>
                </Box>

                {/* Step Progression Footer */}
                {viewingStepOverride === null && (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2, borderTop: '1px solid #E2E8F0' }}>
                    <Button
                      variant="contained"
                      size="large"
                      endIcon={<ArrowForwardRoundedIcon />}
                      onClick={() => handleNextStage('design_sharing')}
                      sx={{
                        px: 4,
                        py: 1.3,
                        borderRadius: 2.5,
                        bgcolor: '#1E293B',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        textTransform: 'none',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                        '&:hover': { bgcolor: '#0F172A' }
                      }}
                    >
                      Proceed to Reference Image
                    </Button>
                  </Box>
                )}
              </Paper>
            )}

            {/* STEP 1: REFERENCE IMAGE */}
            {stepToRender === 1 && (
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 3, md: 4.5 },
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: { xs: 3, sm: 4 },
                  boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)'
                }}
              >
                {/* Header Strip */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3.5, flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.3px', fontSize: { xs: '1.2rem', sm: '1.5rem' } }}>
                        Finalized Reference Designs & Material Images
                      </Typography>
                      <Chip
                        label="CRM Stage 2"
                        size="small"
                        sx={{
                          bgcolor: '#F0F9FF',
                          color: '#0284C7',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          border: '1px solid #BAE6FD',
                          borderRadius: '6px'
                        }}
                      />
                    </Box>
                    <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5, fontWeight: 500 }}>
                      Upload inspiration photos, approved stone samples, and reference drawings.
                    </Typography>
                  </Box>

                  {/* Finalized Design Date Selector */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: '#F8FAFC', p: 1.25, borderRadius: 2.5, border: '1px solid #E2E8F0' }}>
                    <CalendarMonthRoundedIcon sx={{ color: '#B38B36', fontSize: 20 }} />
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', display: 'block', fontSize: '0.68rem', textTransform: 'uppercase' }}>
                        Design Finalized Date
                      </Typography>
                      <input
                        type="date"
                        value={designFinalizedDate}
                        onChange={(e) => setDesignFinalizedDate(e.target.value)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          color: '#1E293B',
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      />
                    </Box>
                  </Box>
                </Box>

                {/* Upload & Camera Action Hub */}
                <Grid container spacing={2.5} sx={{ mb: 4 }}>
                  {/* Action 1: Upload Files */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      component="label"
                      sx={{
                        p: 3.5,
                        border: '2px dashed #C89F5A',
                        borderRadius: 3.5,
                        bgcolor: isUploading ? '#F8FAFC' : '#FFFDF5',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1.5,
                        textAlign: 'center',
                        cursor: isUploading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: '#FFF4E5',
                          borderColor: '#B38B36',
                          transform: 'translateY(-2px)'
                        }
                      }}
                    >
                      <Avatar sx={{ bgcolor: '#FFF4E5', color: '#B38B36', width: 52, height: 52 }}>
                        <CloudUploadIcon sx={{ fontSize: 28 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
                          {isUploading ? 'Uploading Files...' : 'Click to Upload Images & Drawings'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block' }}>
                          Supports JPG, PNG, WebP, PDF & DWG (Multi-select enabled)
                        </Typography>
                      </Box>
                      <input
                        type="file"
                        hidden
                        multiple
                        disabled={isUploading}
                        accept="image/*,.pdf,.dwg"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            setIsUploading(true);
                            const formData = new FormData();
                            Array.from(e.target.files).forEach(f => formData.append('files', f));
                            try {
                              const res = await uploadFiles(formData).unwrap();
                              for (const url of res.urls) {
                                await addDrawing({ projectId: id, title: 'Reference Design', type: 'Reference Design', fileUrl: url }).unwrap();
                              }
                              refetchDrawings();
                              setSnackbarMessage('Images uploaded successfully!');
                            } catch (err) {
                              console.error(err);
                              setSnackbarMessage('Upload failed');
                            } finally {
                              setIsUploading(false);
                              e.target.value = '';
                            }
                          }
                        }}
                      />
                    </Box>
                  </Grid>

                  {/* Action 2: Camera Capture */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      onClick={isUploading ? undefined : startCamera}
                      sx={{
                        p: 3.5,
                        border: '2px dashed #0284C7',
                        borderRadius: 3.5,
                        bgcolor: '#F0F9FF',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1.5,
                        textAlign: 'center',
                        cursor: isUploading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: '#E0F2FE',
                          borderColor: '#0369A1',
                          transform: 'translateY(-2px)'
                        }
                      }}
                    >
                      <Avatar sx={{ bgcolor: '#E0F2FE', color: '#0284C7', width: 52, height: 52 }}>
                        <CameraAltIcon sx={{ fontSize: 28 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
                          Take Live Photo with Camera
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block' }}>
                          Snap physical samples, stone slabs, or site sketches directly
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>

                {/* Finalized Reference Designs Gallery */}
                {drawings && drawings.filter((d: any) => d.type === 'Reference Design').length > 0 ? (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CollectionsRoundedIcon sx={{ fontSize: 20, color: '#B38B36' }} />
                      Uploaded Reference Files ({drawings.filter((d: any) => d.type === 'Reference Design').length})
                    </Typography>

                    <Grid container spacing={2}>
                      {drawings.filter((d: any) => d.type === 'Reference Design').map((drawing: any) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={drawing.id}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 2,
                              borderRadius: 3,
                              bgcolor: '#F8FAFC',
                              border: '1px solid #E2E8F0',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 1.5,
                              transition: 'all 0.2s ease',
                              '&:hover': { borderColor: '#B38B36', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }
                            }}
                          >
                            <Box
                              onClick={() => setPreviewFileUrl(drawing.fileUrl)}
                              sx={{
                                width: '100%',
                                height: 140,
                                borderRadius: 2,
                                overflow: 'hidden',
                                bgcolor: '#FFFFFF',
                                border: '1px solid #E2E8F0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                position: 'relative'
                              }}
                            >
                              {drawing.fileUrl.toLowerCase().endsWith('.pdf') ? (
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                  <PictureAsPdfRoundedIcon sx={{ fontSize: 40, color: '#DC2626' }} />
                                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B' }}>PDF Document</Typography>
                                </Box>
                              ) : (
                                <img src={drawing.fileUrl} alt={drawing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              )}
                            </Box>

                            <Box>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                                  {drawing.title}
                                </Typography>
                                <Chip label={`v${drawing.version}`} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, bgcolor: '#FFF4E5', color: '#B38B36' }} />
                              </Box>
                              {drawing.comments && (
                                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                                  Note: {drawing.comments}
                                </Typography>
                              )}
                              <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.72rem' }}>
                                {new Date(drawing.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, pt: 1, borderTop: '1px solid #E2E8F0' }}>
                              <Button
                                size="small"
                                onClick={() => setPreviewFileUrl(drawing.fileUrl)}
                                sx={{ textTransform: 'none', fontWeight: 700, color: '#0284C7', p: 0 }}
                              >
                                View Preview
                              </Button>
                              <Box sx={{ display: 'flex', gap: 0.5 }}>
                                <Tooltip title="Download File">
                                  <IconButton size="small" onClick={() => handleDownloadFile(drawing.fileUrl, drawing.title)} sx={{ color: '#0284C7' }}>
                                    <DownloadIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Edit Details">
                                  <IconButton size="small" onClick={() => handleEditDrawingClick(drawing)} sx={{ color: '#64748B' }}>
                                    <EditIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete Drawing">
                                  <IconButton size="small" onClick={() => handleDeleteDrawingClick(drawing.id)} sx={{ color: '#DC2626' }}>
                                    <DeleteIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                ) : (
                  <Box sx={{ mb: 4, p: 4, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 3, border: '1px dashed #CBD5E1' }}>
                    <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600 }}>
                      No reference images uploaded yet. Use the upload box or camera above to add inspiration files.
                    </Typography>
                  </Box>
                )}

                {/* Footer Navigation */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, pt: 2, borderTop: '1px solid #E2E8F0' }}>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      if (viewingStepOverride !== null || isProjectActive) handleReturnToActive();
                      else handleNextStage('enquiry');
                    }}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      px: 3.5,
                      py: 1.2,
                      borderRadius: 2.5,
                      borderColor: '#CBD5E1',
                      color: '#1E293B',
                      fontWeight: 700,
                      textTransform: 'none'
                    }}
                  >
                    {viewingStepOverride !== null || isProjectActive ? 'Back to Active Work Order' : 'Back'}
                  </Button>

                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardRoundedIcon />}
                    onClick={() => {
                      if (viewingStepOverride !== null || isProjectActive) handleReturnToActive();
                      else handleFreezeDesign();
                    }}
                    disabled={isUploading}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      px: 4,
                      py: 1.2,
                      borderRadius: 2.5,
                      bgcolor: '#1E293B',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      textTransform: 'none',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                      '&:hover': { bgcolor: '#0F172A' }
                    }}
                  >
                    {viewingStepOverride !== null || isProjectActive ? 'Back to Active Work Order' : (isUploading ? 'Saving...' : 'Proceed to Costing Builder')}
                  </Button>
                </Box>
              </Paper>
            )}

            {/* STEP 2: QUOTATION & COSTING BUILDER */}
            {stepToRender === 2 && (
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 3, md: 4.5 },
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: { xs: 3, sm: 4 },
                  boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)'
                }}
              >
                {/* Header Strip */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5, flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.3px', fontSize: { xs: '1.2rem', sm: '1.5rem' } }}>
                        Quotation & Product Costing Builder
                      </Typography>
                      <Chip
                        label="CRM Stage 3"
                        size="small"
                        sx={{
                          bgcolor: '#FFFBEB',
                          color: '#D97706',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          border: '1px solid #FDE68A',
                          borderRadius: '6px'
                        }}
                      />
                    </Box>
                    <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5, fontWeight: 500 }}>
                      Item-wise product sizing, factory labor costs, taxes, and customer terms.
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                    <Button
                      variant="contained"
                      startIcon={<PictureAsPdfRoundedIcon />}
                      onClick={() => generateQuotationPDF(project, products, quoteDetails, { packageCostEnabled, transportCostEnabled, packageCost, transportCost }, selectedTerms, gstPercent)}
                      sx={{
                        flex: { xs: '1 1 auto', sm: 'none' },
                        bgcolor: '#DC2626',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        textTransform: 'none',
                        borderRadius: 2.5,
                        px: 2.5,
                        py: 1,
                        boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)',
                        '&:hover': { bgcolor: '#B91C1C' }
                      }}
                    >
                      Download PDF Quotation
                    </Button>

                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={handleAddProduct}
                      sx={{
                        flex: { xs: '1 1 auto', sm: 'none' },
                        bgcolor: '#1E293B',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        textTransform: 'none',
                        borderRadius: 2.5,
                        px: 2.5,
                        py: 1,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        '&:hover': { bgcolor: '#0F172A' }
                      }}
                    >
                      Add Product
                    </Button>
                  </Box>
                </Box>

                {/* Product Estimation Table Card */}
                <Box sx={{ mb: { xs: 2.5, sm: 4 }, p: { xs: 1.75, sm: 3 }, border: '1px solid #E2E8F0', borderRadius: 3.5, bgcolor: '#F8FAFC' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B' }}>
                      Product Estimation Breakdown
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                      <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                        {products.length} {products.length === 1 ? 'item' : 'items'} in quotation
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        onClick={handleSaveWholeQuotation}
                        sx={{
                          bgcolor: '#B38B36',
                          color: '#fff',
                          fontWeight: 700,
                          textTransform: 'none',
                          borderRadius: 2,
                          px: 2,
                          fontSize: '0.78rem',
                          '&:hover': { bgcolor: '#9a7628' }
                        }}
                      >
                        💾 Save Quotation
                      </Button>
                    </Box>
                  </Box>

                  {isCompact ? (
                    <Stack spacing={1.5}>
                      {products.map((p) => (
                        <Card
                          key={p.id}
                          elevation={0}
                          sx={{ p: 1.75, borderRadius: 3, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                            {p.photo ? (
                              <Avatar
                                src={p.photo}
                                variant="rounded"
                                onClick={() => setPreviewFileUrl(p.photo!)}
                                sx={{ width: 46, height: 46, border: '1.5px solid #E2E8F0', cursor: 'pointer', flexShrink: 0 }}
                              />
                            ) : (
                              <Box
                                sx={{
                                  width: 46,
                                  height: 46,
                                  borderRadius: 2,
                                  border: '1.5px dashed #CBD5E1',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  bgcolor: '#F8FAFC',
                                  flexShrink: 0
                                }}
                              >
                                <ImageIcon sx={{ fontSize: 18, color: '#94A3B8' }} />
                              </Box>
                            )}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B', wordBreak: 'break-word' }}>
                                {p.category}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>
                                <Chip label={p.unit} size="small" sx={{ fontWeight: 700, fontSize: '0.72rem', height: 22, bgcolor: '#F1F5F9' }} />
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#475569' }}>
                                  {`${p.length || 0}L × ${p.width || 0}W${p.breadth ? ` | ${p.breadth}MM` : ''}`}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                              <IconButton size="small" onClick={() => handleEditProduct(p)} sx={{ width: 34, height: 34, color: '#0284C7', bgcolor: '#F0F9FF' }}>
                                <EditIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                              <IconButton size="small" onClick={() => handleRemoveProduct(p.id)} sx={{ width: 34, height: 34, color: '#DC2626', bgcolor: '#FEF2F2' }}>
                                <DeleteIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Box>
                          </Box>
                          <Divider sx={{ my: 1.25 }} />
                          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1 }}>
                            <Box>
                              <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>Qty</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B' }}>{p.qty}</Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>Rate</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>₹{p.rate.toLocaleString('en-IN')}</Typography>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>Amount</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#B38B36' }}>₹{p.amount.toLocaleString('en-IN')}</Typography>
                            </Box>
                          </Box>
                        </Card>
                      ))}
                      {products.length === 0 && (
                        <Paper elevation={0} sx={{ p: 3, textAlign: 'center', bgcolor: '#FFFFFF', borderRadius: 3, border: '1px solid #E2E8F0' }}>
                          <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>
                            No products added to quotation yet. Tap "Add Product" to build quotation.
                          </Typography>
                        </Paper>
                      )}
                    </Stack>
                  ) : (
                  <TableContainer
                    sx={{
                      bgcolor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: 3,
                      overflowX: 'auto',
                      '&::-webkit-scrollbar': { height: 8 },
                      '&::-webkit-scrollbar-thumb': { bgcolor: '#CBD5E1', borderRadius: 4 }
                    }}
                  >
                    <Table size="small" sx={{ minWidth: 850 }}>
                      <TableHead sx={{ bgcolor: '#F1F5F9' }}>
                        <TableRow>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, color: '#475569', fontSize: '0.75rem' }}>PRODUCT / CATEGORY</TableCell>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, color: '#475569', fontSize: '0.75rem' }}>UNIT</TableCell>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, color: '#475569', fontSize: '0.75rem' }}>DIMENSIONS (L x W x MM)</TableCell>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, color: '#475569', fontSize: '0.75rem' }}>QTY</TableCell>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, color: '#475569', fontSize: '0.75rem' }}>RATE (₹)</TableCell>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, color: '#475569', fontSize: '0.75rem' }}>AMOUNT (₹)</TableCell>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, color: '#475569', fontSize: '0.75rem' }} align="right">ACTIONS</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {products.map((p) => (
                          <TableRow
                            key={p.id}
                            sx={{
                              '& td': { borderBottom: '1px solid #F1F5F9', py: 1.75 },
                              '&:hover': { bgcolor: '#FFFDF5' }
                            }}
                          >
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                {p.photo ? (
                                  <Avatar
                                    src={p.photo}
                                    variant="rounded"
                                    onClick={() => setPreviewFileUrl(p.photo!)}
                                    sx={{ width: 42, height: 42, border: '1.5px solid #E2E8F0', cursor: 'pointer', '&:hover': { opacity: 0.85 } }}
                                  />
                                ) : (
                                  <Box
                                    sx={{
                                      width: 42,
                                      height: 42,
                                      borderRadius: 2,
                                      border: '1.5px dashed #CBD5E1',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      bgcolor: '#F8FAFC'
                                    }}
                                  >
                                    <ImageIcon sx={{ fontSize: 18, color: '#94A3B8' }} />
                                  </Box>
                                )}
                                <Box>
                                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                                    {p.category}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip label={p.unit} size="small" sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: '#F1F5F9' }} />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                                {`${p.length || 0}L × ${p.width || 0}W ${p.breadth ? `| ${p.breadth}MM` : ''}`}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                                {p.qty}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                                ₹{p.rate.toLocaleString('en-IN')}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#B38B36', fontSize: '0.92rem' }}>
                                ₹{p.amount.toLocaleString('en-IN')}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <IconButton size="small" onClick={() => handleEditProduct(p)} sx={{ mr: 1, color: '#0284C7', bgcolor: '#F0F9FF', '&:hover': { bgcolor: '#E0F2FE' } }}>
                                <EditIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                              <IconButton size="small" onClick={() => handleRemoveProduct(p.id)} sx={{ color: '#DC2626', bgcolor: '#FEF2F2', '&:hover': { bgcolor: '#FEE2E2' } }}>
                                <DeleteIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                        {products.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 5, color: '#94A3B8' }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                No products added to quotation yet. Click "+ Add Product" to build quotation.
                              </Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  )}

                  {/* Two-Column Financial & Terms Summary */}
                  <Box sx={{ mt: 3, width: '100%' }}>
                    {(() => {
                      const totalProductsAmount = products.reduce((acc, p) => acc + p.amount, 0);

                      let additionalTotal = 0;
                      if (Array.isArray(quoteDetails)) {
                        additionalTotal = quoteDetails.reduce((sum, item) => sum + Number(item.amount || 0), 0);
                      } else if (typeof quoteDetails === 'object') {
                        Object.values(quoteDetails).forEach((costs: any) => {
                          if (Array.isArray(costs)) {
                            additionalTotal += costs.reduce((sum, item) => sum + Number(item.amount || 0), 0);
                          }
                        });
                      }

                      let globalCostTotal = 0;
                      if (packageCostEnabled) globalCostTotal += Number(packageCost || 0);
                      if (transportCostEnabled) globalCostTotal += Number(transportCost || 0);

                      const subTotal = totalProductsAmount + globalCostTotal;
                      const gstAmount = (subTotal * gstPercent) / 100;
                      const finalBill = subTotal + gstAmount;

                      return (
                        <Grid container spacing={3} sx={{ mt: 1 }}>
                          {/* Terms & Conditions (Left Column) */}
                          <Grid size={{ xs: 12, md: 6 }}>
                            <Card
                              elevation={0}
                              sx={{
                                p: { xs: 1.75, sm: 3 },
                                borderRadius: 3,
                                bgcolor: '#FFFFFF',
                                border: '1px solid #E2E8F0',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between'
                              }}
                            >
                              <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
                                    Commercial Terms & Conditions
                                  </Typography>
                                  <Button size="small" variant="outlined" onClick={() => setIsTermsDialogOpen(true)} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, borderColor: '#CBD5E1', color: '#1E293B' }}>
                                    Select / Add Terms
                                  </Button>
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 220, overflowY: 'auto', pr: 1 }}>
                                  {selectedTerms.length === 0 ? (
                                    <Typography variant="body2" sx={{ color: '#94A3B8', fontStyle: 'italic', p: 2, bgcolor: '#F8FAFC', borderRadius: 2, textAlign: 'center' }}>
                                      No specific terms attached. Standard factory delivery terms will apply.
                                    </Typography>
                                  ) : (
                                    selectedTerms.map((term: string, i: number) => (
                                      <Box key={i} sx={{ display: 'flex', gap: 1.5, p: 1.25, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 2, alignItems: 'center' }}>
                                        <Typography variant="caption" sx={{ fontWeight: 800, color: '#B38B36', minWidth: 20 }}>
                                          {i + 1}.
                                        </Typography>
                                        <Typography variant="caption" sx={{ flex: 1, color: '#334155', fontWeight: 600, lineHeight: 1.3 }} title={term}>
                                          {term}
                                        </Typography>
                                        <IconButton size="small" onClick={() => setSelectedTerms(selectedTerms.filter((t: string) => t !== term))} sx={{ color: '#DC2626', p: 0.5 }}>
                                          <CloseIcon sx={{ fontSize: 14 }} />
                                        </IconButton>
                                      </Box>
                                    ))
                                  )}
                                </Box>
                              </Box>
                            </Card>
                          </Grid>

                          {/* Executive Quotation Financial Summary (Right Column) */}
                          <Grid size={{ xs: 12, md: 6 }}>
                            <Card
                              elevation={0}
                              sx={{
                                p: { xs: 1.75, sm: 3 },
                                borderRadius: 3,
                                bgcolor: '#FFFFFF',
                                border: '1.5px solid #E2E8F0',
                                boxShadow: '0 4px 14px rgba(0,0,0,0.02)'
                              }}
                            >
                              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B', mb: 2.5, pb: 1, borderBottom: '1px solid #E2E8F0' }}>
                                Quotation Breakdown
                              </Typography>

                              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600 }}>Total Products Base Amount</Typography>
                                  <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B' }}>₹{totalProductsAmount.toLocaleString('en-IN')}</Typography>
                                </Box>

                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Checkbox size="small" checked={packageCostEnabled} onChange={(e) => setPackageCostEnabled(e.target.checked)} sx={{ p: 0, color: '#B38B36', '&.Mui-checked': { color: '#B38B36' } }} />
                                    <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600 }}>Packaging / Crating Charges</Typography>
                                  </Box>
                                  {packageCostEnabled ? (
                                    <TextField
                                      size="small"
                                      type="number"
                                      value={packageCost === 0 ? '' : packageCost}
                                      onChange={(e) => setPackageCost(Number(e.target.value))}
                                      sx={{ width: { xs: '100%', sm: 110 }, '& .MuiInputBase-input': { textAlign: 'right', fontWeight: 700, py: 0.5 } }}
                                      placeholder="₹0"
                                      variant="outlined"
                                    />
                                  ) : (
                                    <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>-</Typography>
                                  )}
                                </Box>

                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Checkbox size="small" checked={transportCostEnabled} onChange={(e) => setTransportCostEnabled(e.target.checked)} sx={{ p: 0, color: '#B38B36', '&.Mui-checked': { color: '#B38B36' } }} />
                                    <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600 }}>Transport / Installation Cost</Typography>
                                  </Box>
                                  {transportCostEnabled ? (
                                    <TextField
                                      size="small"
                                      type="number"
                                      value={transportCost === 0 ? '' : transportCost}
                                      onChange={(e) => setTransportCost(Number(e.target.value))}
                                      sx={{ width: { xs: '100%', sm: 110 }, '& .MuiInputBase-input': { textAlign: 'right', fontWeight: 700, py: 0.5 } }}
                                      placeholder="₹0"
                                      variant="outlined"
                                    />
                                  ) : (
                                    <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>-</Typography>
                                  )}
                                </Box>

                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600 }}>GST Applicable</Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                    <Select
                                      size="small"
                                      value={gstPercent}
                                      onChange={(e) => setGstPercent(Number(e.target.value))}
                                      sx={{ height: 32, borderRadius: 2, fontWeight: 700, fontSize: '0.82rem' }}
                                    >
                                      <MenuItem value={0}>0%</MenuItem>
                                      <MenuItem value={5}>5%</MenuItem>
                                      <MenuItem value={12}>12%</MenuItem>
                                      <MenuItem value={18}>18%</MenuItem>
                                      <MenuItem value={28}>28%</MenuItem>
                                    </Select>
                                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#DC2626', minWidth: 80, textAlign: 'right' }}>
                                      + ₹{gstAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                    </Typography>
                                  </Box>
                                </Box>

                                <Divider sx={{ my: 0.5 }} />

                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, bgcolor: '#FFFDF5', p: 1.75, borderRadius: 2.5, border: '1px solid #FFE0B2' }}>
                                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B' }}>
                                    Grand Total
                                  </Typography>
                                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#B38B36' }}>
                                    ₹{finalBill.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                  </Typography>
                                </Box>

                                <Button
                                  variant="contained"
                                  fullWidth
                                  onClick={handleSaveWholeQuotation}
                                  sx={{
                                    mt: 2,
                                    py: 1.25,
                                    borderRadius: 2,
                                    bgcolor: '#1E293B',
                                    color: '#fff',
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    boxShadow: '0 2px 4px rgba(30, 41, 59, 0.2)',
                                    '&:hover': {
                                      bgcolor: '#0F172A',
                                      boxShadow: '0 4px 6px rgba(30, 41, 59, 0.3)'
                                    }
                                  }}
                                >
                                  Save Quotation
                                </Button>
                              </Box>
                            </Card>
                          </Grid>
                        </Grid>
                      );
                    })()}
                  </Box>
                </Box>

                {/* Additional Processing Costs for Selected Product */}
                {(() => {
                  const currentCostId = activeCostProductId || (products.length > 0 ? products[0].id : null);
                  return (
                    <Box sx={{ mb: 4, p: { xs: 1.75, sm: 3 }, border: '1px solid #E2E8F0', borderRadius: 3.5, bgcolor: '#F8FAFC' }}>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', mb: 2.5, fontSize: { xs: '1.05rem', sm: '1.25rem' } }}>
                        Additional Processing Costs {currentCostId ? `(${products.find(p => p.id === currentCostId)?.category || 'Selected Product'})` : ''}
                      </Typography>

                      {currentCostId ? (
                        <Box>
                          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr 1fr 1fr' }, gap: 2, p: { xs: 1.75, sm: 3 }, bgcolor: '#FFFFFF', borderRadius: 3, border: '1px solid #E2E8F0', mb: 2 }}>
                            {(quoteDetails[currentCostId] || getDefaultCosts()).map((item: any) => (
                              <Box key={item.id}>
                                <TextField
                                  fullWidth
                                  type="number"
                                  label={item.name}
                                  value={item.amount === 0 ? '' : item.amount}
                                  onChange={(e) => {
                                    const val = Number(e.target.value);
                                    setQuoteDetails(prev => {
                                      const list = prev[currentCostId] || getDefaultCosts();
                                      return { ...prev, [currentCostId]: list.map(c => c.id === item.id ? { ...c, amount: val } : c) };
                                    });
                                  }}
                                  slotProps={{
                                    input: {
                                      startAdornment: <InputAdornment position="start">₹</InputAdornment>
                                    }
                                  }}
                                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
                                />
                              </Box>
                            ))}
                          </Box>

                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                            <Button
                              variant="outlined"
                              onClick={() => { setCustomCostName(''); setIsCostDialogOpen(true); }}
                              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, borderColor: '#CBD5E1', color: '#1E293B' }}
                            >
                              + Manage Cost Items
                            </Button>
                            <Chip
                              label={`Total Additional Cost: ₹${((quoteDetails[currentCostId] || []).reduce((acc: number, item: any) => acc + Number(item.amount || 0), 0)).toLocaleString('en-IN')}`}
                              sx={{ bgcolor: '#FFF4E5', color: '#B38B36', fontWeight: 800, fontSize: '0.85rem', minHeight: 32, height: 'auto', maxWidth: '100%', border: '1px solid #FFE0B2', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.5 } }}
                            />
                          </Box>
                        </Box>
                      ) : (
                        <Box sx={{ p: 4, textAlign: 'center', color: '#94A3B8', bgcolor: '#FFFFFF', borderRadius: 2.5, border: '1px dashed #CBD5E1' }}>
                          Please add a product to estimation above to specify item-level additional processing costs.
                        </Box>
                      )}
                    </Box>
                  );
                })()}

                {/* Footer Actions */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, pt: 2, borderTop: '1px solid #E2E8F0' }}>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      if (viewingStepOverride !== null || isProjectActive) handleReturnToActive();
                      else handleNextStage('design_sharing');
                    }}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      px: 3.5,
                      py: 1.2,
                      borderRadius: 2.5,
                      borderColor: '#CBD5E1',
                      color: '#1E293B',
                      fontWeight: 700,
                      textTransform: 'none'
                    }}
                  >
                    {viewingStepOverride !== null || isProjectActive ? 'Back to Active Work Order' : 'Back'}
                  </Button>

                  <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                    {(viewingStepOverride !== null || isProjectActive) && (
                      <Button
                        variant="contained"
                        size="large"
                        onClick={handleSaveWholeQuotation}
                        sx={{
                          flex: { xs: '1 1 auto', sm: 'none' },
                          px: 3.5,
                          py: 1.2,
                          borderRadius: 2.5,
                          bgcolor: '#B38B36',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          textTransform: 'none',
                          boxShadow: '0 4px 14px rgba(179, 139, 54, 0.2)',
                          '&:hover': { bgcolor: '#9A7628' }
                        }}
                      >
                        💾 Save Quotation
                      </Button>
                    )}
                    <Button
                      variant="contained"
                      size="large"
                      endIcon={<CheckCircleRoundedIcon />}
                      onClick={async () => {
                        if (viewingStepOverride !== null || isProjectActive) {
                          await handleSaveWholeQuotation();
                          handleReturnToActive();
                        } else {
                          await handleCreateQuotation();
                        }
                      }}
                      sx={{
                        flex: { xs: '1 1 auto', sm: 'none' },
                        px: 4,
                        py: 1.2,
                        borderRadius: 2.5,
                        bgcolor: '#1E293B',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        textTransform: 'none',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                        '&:hover': { bgcolor: '#0F172A' }
                      }}
                    >
                      {viewingStepOverride !== null || isProjectActive ? 'Save & Back to Work Order' : 'Save & Proceed to Advance Payment'}
                    </Button>
                  </Box>
                </Box>
              </Paper>
            )}

            {/* STEP 3: ADVANCE PAYMENT */}
            {stepToRender === 3 && (
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 3, md: 4.5 },
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: { xs: 3, sm: 4 },
                  boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)'
                }}
              >
                {/* Header Strip */}
                <Box sx={{ mb: 3.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.3px', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                      Advance Payment & Work Order Freeze
                    </Typography>
                    <Chip
                      label="CRM Stage 4"
                      size="small"
                      sx={{
                        bgcolor: '#ECFDF5',
                        color: '#059669',
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        border: '1px solid #A7F3D0',
                        borderRadius: '6px'
                      }}
                    />
                  </Box>
                  <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5, fontWeight: 500 }}>
                    Record client token advance to freeze commercial terms and convert enquiry into an Active Work Order.
                  </Typography>
                </Box>

                {/* Financial Overview Banner */}
                {(() => {
                  const quoteTotal = project.quotations?.[0]?.finalAmount || 0;
                  const recordedAdvance = advancePayment || 0;
                  const balanceAmount = quoteTotal > 0 ? Math.max(0, quoteTotal - recordedAdvance) : 0;

                  return (
                    <Grid container spacing={2.5} sx={{ mb: 4 }}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Card elevation={0} sx={{ p: 2.5, borderRadius: 3, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                            Approved Quotation Total
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.5 }}>
                            ₹{quoteTotal.toLocaleString('en-IN')}
                          </Typography>
                        </Card>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Card elevation={0} sx={{ p: 2.5, borderRadius: 3, bgcolor: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>
                            Advance To Be Recorded
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 800, color: '#059669', mt: 0.5 }}>
                            ₹{recordedAdvance.toLocaleString('en-IN')}
                          </Typography>
                        </Card>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Card elevation={0} sx={{ p: 2.5, borderRadius: 3, bgcolor: '#FFFDF5', border: '1px solid #FFE0B2' }}>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#B38B36', textTransform: 'uppercase' }}>
                            Balance Payable on Dispatch
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 800, color: '#B38B36', mt: 0.5 }}>
                            ₹{balanceAmount.toLocaleString('en-IN')}
                          </Typography>
                        </Card>
                      </Grid>
                    </Grid>
                  );
                })()}

                {/* Payment Intake Form Card */}
                <Box sx={{ mb: 4, p: { xs: 2, sm: 3.5 }, bgcolor: '#F8FAFC', borderRadius: 3.5, border: '1px solid #E2E8F0' }}>
                  {/* Quick Preset Buttons */}
                  {project.quotations?.[0]?.finalAmount > 0 && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', display: 'block', mb: 1, textTransform: 'uppercase' }}>
                        Quick Advance Presets
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                        {[
                          { label: '25% Token', pct: 0.25 },
                          { label: '50% Standard Advance', pct: 0.50 },
                          { label: '100% Full Payment', pct: 1.0 }
                        ].map((preset) => {
                          const quoteTotal = project.quotations?.[0]?.finalAmount || 0;
                          const calculatedAmount = Math.round(quoteTotal * preset.pct);
                          const isSelected = advancePayment === calculatedAmount;

                          return (
                            <Button
                              key={preset.label}
                              size="small"
                              variant={isSelected ? 'contained' : 'outlined'}
                              onClick={() => setAdvancePayment(calculatedAmount)}
                              sx={{
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 700,
                                px: 2,
                                py: 0.75,
                                bgcolor: isSelected ? '#1E293B' : '#FFFFFF',
                                color: isSelected ? '#FFFFFF' : '#1E293B',
                                borderColor: isSelected ? '#1E293B' : '#CBD5E1',
                                '&:hover': { bgcolor: isSelected ? '#0F172A' : '#FFFDF5', borderColor: '#B38B36' }
                              }}
                            >
                              {preset.label} (₹{calculatedAmount.toLocaleString('en-IN')})
                            </Button>
                          );
                        })}
                      </Box>
                    </Box>
                  )}

                  <Grid container spacing={3} sx={{ alignItems: 'center' }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Advance Payment Received (₹)"
                        value={advancePayment === 0 ? '' : advancePayment}
                        onChange={(e) => setAdvancePayment(Number(e.target.value))}
                        slotProps={{
                          input: {
                            startAdornment: <InputAdornment position="start">₹</InputAdornment>
                          }
                        }}
                        sx={{ bgcolor: '#FFFFFF', '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
                      />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4 }}>
                      <FormControl fullWidth sx={{ bgcolor: '#FFFFFF', '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}>
                        <InputLabel>Payment Mode</InputLabel>
                        <Select
                          value={paymentMethod}
                          label="Payment Mode"
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                          <MenuItem value="Bank">Bank Transfer / NEFT / RTGS</MenuItem>
                          <MenuItem value="UPI">UPI / Online Payment</MenuItem>
                          <MenuItem value="Cheque">Cheque</MenuItem>
                          <MenuItem value="Cash">Cash</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        fullWidth
                        type="date"
                        label="Payment Receipt Date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={{ bgcolor: '#FFFFFF', '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
                      />
                    </Grid>
                  </Grid>

                  {advancePayment > 0 && (
                    <Box sx={{ mt: 3, pt: 2.5, borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                      <Typography variant="body2" sx={{ color: '#059669', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
                        Advance receipt ready to generate
                      </Typography>
                      <Button
                        variant="outlined"
                        startIcon={<PictureAsPdfRoundedIcon />}
                        onClick={handleDownloadReceipt}
                        sx={{
                          borderRadius: 2,
                          fontWeight: 700,
                          textTransform: 'none',
                          color: '#0284C7',
                          borderColor: '#BAE6FD',
                          bgcolor: '#F0F9FF',
                          '&:hover': { bgcolor: '#E0F2FE' }
                        }}
                      >
                        Download Payment Receipt PDF
                      </Button>
                    </Box>
                  )}
                </Box>

                {/* Footer Navigation */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, pt: 2, borderTop: '1px solid #E2E8F0' }}>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      if (viewingStepOverride !== null || isProjectActive) handleReturnToActive();
                      else handleNextStage('quotation');
                    }}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      px: 3.5,
                      py: 1.2,
                      borderRadius: 2.5,
                      borderColor: '#CBD5E1',
                      color: '#1E293B',
                      fontWeight: 700,
                      textTransform: 'none'
                    }}
                  >
                    {viewingStepOverride !== null || isProjectActive ? 'Back to Active Work Order' : 'Back'}
                  </Button>

                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<CheckCircleRoundedIcon />}
                    onClick={() => {
                      if (viewingStepOverride !== null || isProjectActive) handleReturnToActive();
                      else handleAdvancePayment();
                    }}
                    disabled={isCreatingInvoice}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      px: 4,
                      py: 1.3,
                      borderRadius: 2.5,
                      bgcolor: (viewingStepOverride !== null || isProjectActive) ? '#1E293B' : '#059669',
                      color: '#FFFFFF',
                      fontWeight: 800,
                      textTransform: 'none',
                      boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)',
                      '&:hover': { bgcolor: (viewingStepOverride !== null || isProjectActive) ? '#0F172A' : '#047857' }
                    }}
                  >
                    {viewingStepOverride !== null || isProjectActive ? 'Back to Active Work Order' : (isCreatingInvoice ? 'Processing...' : 'Confirm Advance & Convert to Work Order')}
                  </Button>
                </Box>
              </Paper>
            )}

            {/* STEP 4: SHOP DRAWING & APPROVAL */}
            {stepToRender === 4 && (
              <Paper 
                elevation={0} 
                sx={{ 
                  p: { xs: 2, sm: 3, md: 4.5 }, 
                  bgcolor: '#FFFFFF', 
                  border: '1px solid #E2E8F0', 
                  borderRadius: { xs: 3, sm: 4 }, 
                  boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)' 
                }}
              >
                {/* Header Strip */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3.5, flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.3px', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                        Shop Drawing & Design Approval
                      </Typography>
                      <Chip
                        label="Stage 5: Technical Drawings"
                        size="small"
                        sx={{
                          bgcolor: '#EFF6FF',
                          color: '#1D4ED8',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          border: '1px solid #BAE6FD',
                          borderRadius: '6px'
                        }}
                      />
                    </Box>
                    <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5, fontWeight: 500 }}>
                      Upload finalized shop drawings, production layouts, CAD blueprints, and 3D renders.
                    </Typography>
                  </Box>

                  {/* Date Badge */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: '#F8FAFC', p: 1.25, borderRadius: 2.5, border: '1px solid #E2E8F0' }}>
                    <CalendarMonthRoundedIcon sx={{ color: '#B38B36', fontSize: 20 }} />
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', display: 'block', fontSize: '0.68rem', textTransform: 'uppercase' }}>
                        Approval Date
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B', fontSize: '0.85rem' }}>
                        {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Dual Action Hub */}
                <Grid container spacing={2.5} sx={{ mb: 4 }}>
                  {/* Action 1: Upload Blueprints & CAD */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      component="label"
                      sx={{
                        p: 3.5,
                        border: '2px dashed #C89F5A',
                        borderRadius: 3.5,
                        bgcolor: isUploading ? '#F8FAFC' : '#FFFDF5',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1.5,
                        textAlign: 'center',
                        cursor: isUploading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: '#FFF4E5',
                          borderColor: '#B38B36',
                          transform: 'translateY(-2px)'
                        }
                      }}
                    >
                      <Avatar sx={{ bgcolor: '#FFF4E5', color: '#B38B36', width: 52, height: 52 }}>
                        <CloudUploadIcon sx={{ fontSize: 28 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
                          {isUploading ? 'Uploading Drawings...' : 'Click to Upload Shop Drawings & CAD'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block' }}>
                          Supports JPG, PNG, WebP, PDF & DWG (Multi-select enabled)
                        </Typography>
                      </Box>
                      <input
                        type="file"
                        hidden
                        multiple
                        disabled={isUploading}
                        accept="image/*,.pdf,.dwg"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            setIsUploading(true);
                            const formData = new FormData();
                            Array.from(e.target.files).forEach(f => formData.append('files', f));
                            try {
                              const res = await uploadFiles(formData).unwrap();
                              for (const url of res.urls) {
                                await addDrawing({ projectId: id, title: 'Shop Drawing', type: 'Shop Drawing', fileUrl: url }).unwrap();
                              }
                              refetchDrawings();
                              setSnackbarMessage('Shop drawings uploaded successfully!');
                            } catch (err) {
                              console.error(err);
                              setSnackbarMessage('Upload failed');
                            } finally {
                              setIsUploading(false);
                              e.target.value = '';
                            }
                          }
                        }}
                      />
                    </Box>
                  </Grid>

                  {/* Action 2: Camera Capture */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      onClick={isUploading ? undefined : startCamera}
                      sx={{
                        p: 3.5,
                        border: '2px dashed #0284C7',
                        borderRadius: 3.5,
                        bgcolor: '#F0F9FF',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1.5,
                        textAlign: 'center',
                        cursor: isUploading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: '#E0F2FE',
                          borderColor: '#0369A1',
                          transform: 'translateY(-2px)'
                        }
                      }}
                    >
                      <Avatar sx={{ bgcolor: '#E0F2FE', color: '#0284C7', width: 52, height: 52 }}>
                        <CameraAltIcon sx={{ fontSize: 28 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
                          Snap Physical Blueprint / Layout
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block' }}>
                          Take instant photos of printed workshop drawings or site revisions
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>

                {/* Uploaded Shop Drawings Gallery */}
                {drawings && drawings.filter((d: any) => d.type === 'Shop Drawing').length > 0 ? (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DescriptionRoundedIcon sx={{ fontSize: 20, color: '#B38B36' }} />
                      Uploaded Shop Drawings ({drawings.filter((d: any) => d.type === 'Shop Drawing').length})
                    </Typography>

                    <Grid container spacing={2}>
                      {drawings.filter((d: any) => d.type === 'Shop Drawing').map((drawing: any) => (
                        <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={drawing.id}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 2,
                              borderRadius: 3,
                              bgcolor: '#F8FAFC',
                              border: '1px solid #E2E8F0',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 1.5,
                              transition: 'all 0.2s ease',
                              '&:hover': { borderColor: '#B38B36', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }
                            }}
                          >
                            <Box
                              onClick={() => setPreviewFileUrl(drawing.fileUrl)}
                              sx={{
                                width: '100%',
                                height: 140,
                                borderRadius: 2,
                                overflow: 'hidden',
                                bgcolor: '#FFFFFF',
                                border: '1px solid #E2E8F0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                position: 'relative'
                              }}
                            >
                              {drawing.fileUrl.toLowerCase().endsWith('.pdf') ? (
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                  <PictureAsPdfRoundedIcon sx={{ fontSize: 40, color: '#DC2626' }} />
                                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B' }}>PDF Blueprint</Typography>
                                </Box>
                              ) : (
                                <img src={drawing.fileUrl} alt={drawing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              )}
                            </Box>

                            <Box>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                                  {drawing.title}
                                </Typography>
                                <Chip label={`v${drawing.version}`} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, bgcolor: '#FFF4E5', color: '#B38B36' }} />
                              </Box>
                              {drawing.comments && (
                                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                                  Note: {drawing.comments}
                                </Typography>
                              )}
                              <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.72rem' }}>
                                {new Date(drawing.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, pt: 1, borderTop: '1px solid #E2E8F0' }}>
                              <Button
                                size="small"
                                onClick={() => setPreviewFileUrl(drawing.fileUrl)}
                                sx={{ textTransform: 'none', fontWeight: 700, color: '#0284C7', p: 0 }}
                              >
                                View Preview
                              </Button>
                              <Box sx={{ display: 'flex', gap: 0.5 }}>
                                <Tooltip title="Download File">
                                  <IconButton size="small" onClick={() => handleDownloadFile(drawing.fileUrl, drawing.title)} sx={{ color: '#0284C7' }}>
                                    <DownloadIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Edit Details">
                                  <IconButton size="small" onClick={() => handleEditDrawingClick(drawing)} sx={{ color: '#64748B' }}>
                                    <EditIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete Drawing">
                                  <IconButton size="small" onClick={() => handleDeleteDrawingClick(drawing.id)} sx={{ color: '#DC2626' }}>
                                    <DeleteIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                ) : (
                  <Box sx={{ mb: 4, p: 4, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 3, border: '1px dashed #CBD5E1' }}>
                    <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600 }}>
                      No shop drawings uploaded yet. Use the upload box or camera above to add technical blueprints.
                    </Typography>
                  </Box>
                )}

                {/* Footer Navigation */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, pt: 2, borderTop: '1px solid #E2E8F0' }}>
                  <Button 
                    variant="outlined" 
                    size="large" 
                    onClick={() => {
                      if (viewingStepOverride !== null || isProjectActive) handleReturnToActive();
                      else handleNextStage('advance_payment');
                    }} 
                    sx={{ 
                      width: { xs: '100%', sm: 'auto' },
                      px: 3.5, 
                      py: 1.2, 
                      borderRadius: 2.5,
                      borderColor: '#CBD5E1',
                      color: '#1E293B',
                      fontWeight: 700,
                      textTransform: 'none'
                    }}
                  >
                    {viewingStepOverride !== null || isProjectActive ? 'Back to Active Work Order' : 'Back'}
                  </Button>
                  <Box sx={{ display: 'flex', gap: 2, width: { xs: '100%', sm: 'auto' } }}>
                    <Button 
                      variant="contained" 
                      size="large" 
                      endIcon={<ArrowForwardRoundedIcon />}
                      onClick={async () => {
                        if (viewingStepOverride !== null) {
                           handleReturnToActive();
                        } else {
                           await updateProject({ id: id as string, data: { status: 'production' } }).unwrap();
                           setActiveStep(5);
                           setViewingStepOverride(null);
                           refetch();
                        }
                      }} 
                      sx={{ 
                        width: { xs: '100%', sm: 'auto' },
                        px: 4, 
                        py: 1.3, 
                        borderRadius: 2.5, 
                        bgcolor: viewingStepOverride !== null ? '#1E293B' : '#059669', 
                        color: '#FFFFFF',
                        fontWeight: 800,
                        textTransform: 'none',
                        boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)',
                        '&:hover': { bgcolor: viewingStepOverride !== null ? '#0F172A' : '#047857' } 
                      }}
                    >
                      {viewingStepOverride !== null ? 'Back to Active Work Order' : 'Proceed to Production Pipeline'}
                    </Button>
                  </Box>
                </Box>
              </Paper>
            )}

            {/* STEP 5: PRODUCTION TRACKING (ALWAYS VISIBLE ACTIVE WORK ORDER) */}
            {stepToRender >= 5 && (() => {
              const getSlabCategory = (s: any) => {
                const sName = String(s?.name || '').trim();
                const prod = products?.find((p: any) => {
                  const cat = String(p?.category || '').trim();
                  const pName = String(p?.productName || p?.name || '').trim();
                  if (!cat || (pName && cat.toLowerCase() === pName.toLowerCase())) return false;
                  return sName.toLowerCase() === cat.toLowerCase() || sName.toLowerCase().startsWith(cat.toLowerCase() + ' ');
                });
                return prod?.category || sName.replace(/\s+\d+(\s*\(\d+\))?$/, '').trim();
              };
              const categories = Array.from(new Set(projectSlabs?.map(getSlabCategory).filter(Boolean))) as string[];

              const filteredSlabs = projectSlabs?.filter((s: any) => {
                const matchesSearch = !slabSearchQuery || 
                  s.name.toLowerCase().includes(slabSearchQuery.toLowerCase()) || 
                  (s.size && s.size.toLowerCase().includes(slabSearchQuery.toLowerCase()));
                const slabCategory = getSlabCategory(s);
                const matchesCategory = slabCategoryFilter === 'All' || slabCategory === slabCategoryFilter;
                return matchesSearch && matchesCategory;
              }) || [];

              const filteredIdSet = new Set(filteredSlabs.map((s: any) => s.id));
              const selectedInFilterCount = selectedSlabIds.filter(sid => filteredIdSet.has(sid)).length;
              const isAllFilteredSelected = filteredSlabs.length > 0 && selectedInFilterCount === filteredSlabs.length;
              const isSomeFilteredSelected = selectedInFilterCount > 0 && !isAllFilteredSelected;
              const displayedSlabs = filteredSlabs.slice(0, visibleSlabsLimit);
              const remainingSlabsCount = Math.max(0, filteredSlabs.length - displayedSlabs.length);

              return (
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 1.75, sm: 2.5, md: 3 },
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: { xs: 3, sm: 4 },
                    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)',
                    width: '100%'
                  }}
                >
                  {viewingStepOverride !== null && (
                    <Button startIcon={<ArrowBackIcon />} variant="text" size="small" onClick={handleReturnToActive} sx={{ mb: 2.5, fontWeight: 700, color: '#0284C7', textTransform: 'none' }}>
                      Back to Active Work Order
                    </Button>
                  )}

                  {/* WORK ORDER FINALIZED / COMPLETED BANNER */}
                  {project?.status === 'completed' && (
                    <Box
                      sx={{
                        p: 2.5,
                        mb: 3,
                        borderRadius: 3.5,
                        bgcolor: '#F0FDF4',
                        border: '1.5px solid #86EFAC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2,
                        boxShadow: '0 4px 15px rgba(5, 150, 105, 0.06)'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
                        <Box sx={{ p: 1, bgcolor: '#DCFCE7', color: '#166534', borderRadius: '50%', display: 'flex' }}>
                          <CheckCircleRoundedIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#0F172A', lineHeight: 1.2, mb: 0.25 }}>
                            Work Order Finalized & Production Completed!
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#047857', fontWeight: 600 }}>
                            All manufacturing stages are complete. Full slab specifications, tracking details, and actions remain active below.
                          </Typography>
                        </Box>
                      </Box>
                      <Button
                        variant="contained"
                        startIcon={<TableChartRoundedIcon sx={{ fontSize: 20 }} />}
                        onClick={() => exportProjectProductionExcel({ project, slabs: projectSlabs, machines, productionLogs })}
                        sx={{
                          bgcolor: '#059669',
                          fontWeight: 800,
                          textTransform: 'none',
                          borderRadius: 2,
                          px: 2.5,
                          py: 1,
                          fontSize: '0.88rem',
                          boxShadow: 'none',
                          '&:hover': { bgcolor: '#047857' }
                        }}
                      >
                        Download Excel Report (.xlsx)
                      </Button>
                    </Box>
                  )}

                  {/* Executive Header Bar */}
                  <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 4, bgcolor: '#FFFFFF', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 2.5, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                            <Typography variant="h5" sx={{ fontWeight: 900, color: '#0F172A', letterSpacing: '-0.3px', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                              Slabs & Production Planning
                            </Typography>
                            <Chip
                              label={isPlanningMode ? 'Stage Configuration' : (project?.status === 'completed' ? 'Completed' : 'In Production')}
                              size="small"
                              sx={{
                                bgcolor: isPlanningMode ? '#FEF3C7' : '#ECFDF5',
                                color: isPlanningMode ? '#B45309' : '#059669',
                                fontWeight: 800,
                                fontSize: '0.72rem',
                                border: '1px solid',
                                borderColor: isPlanningMode ? '#FDE68A' : '#A7F3D0',
                                borderRadius: '6px'
                              }}
                            />
                          </Box>
                          <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
                            Configure manufacturing stages for each slab and track their production progress.
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                          <Button 
                            variant="contained" 
                            startIcon={<AutoAwesomeRoundedIcon />} 
                            onClick={() => {
                              if (projectSlabs && projectSlabs.length > 0) {
                                initMasterMakerFromSlab(projectSlabs[0]);
                              } else {
                                generateMasterMatrixPreview(masterBaseName, masterCopiesCount, masterLength, masterWidth, masterThickness, masterUnit, masterRequiredStages);
                              }
                              setMasterMakerOpen(true);
                            }}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 800,
                              bgcolor: '#B38B36',
                              color: '#FFFFFF',
                              boxShadow: '0 2px 10px rgba(179, 139, 54, 0.25)',
                              '&:hover': { bgcolor: '#967226' }
                            }}
                          >
                            Master Maker
                          </Button>

                          <Button 
                            variant="contained" 
                            startIcon={<AssignmentRoundedIcon />} 
                            onClick={() => setMaterialPlanningOpen(true)}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 800,
                              bgcolor: '#059669',
                              color: '#FFFFFF',
                              boxShadow: '0 2px 10px rgba(5, 150, 105, 0.25)',
                              '&:hover': { bgcolor: '#047857' }
                            }}
                          >
                            Material Planning
                          </Button>

                          <Button 
                            variant="outlined" 
                            startIcon={<FlashOnRoundedIcon />} 
                            onClick={() => setManualApprovalOpen(true)}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 700,
                              borderColor: '#059669',
                              color: '#059669',
                              bgcolor: '#FFFFFF',
                              '&:hover': { borderColor: '#047857', bgcolor: '#ECFDF5' }
                            }}
                          >
                            Manual Approval
                          </Button>

                          <Button 
                            variant="outlined" 
                            startIcon={<TableChartRoundedIcon />} 
                            onClick={() => {
                              try {
                                exportProjectProductionExcel({ project, slabs: projectSlabs, machines, productionLogs });
                                setSnackbarMessage('Production Excel downloaded successfully!');
                              } catch (e) {
                                console.error(e);
                                setSnackbarMessage('Failed to export Production Excel');
                              }
                            }}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontWeight: 700,
                              borderColor: '#10B981',
                              color: '#059669',
                              bgcolor: '#FFFFFF',
                              '&:hover': { borderColor: '#059669', bgcolor: '#ECFDF5' }
                            }}
                          >
                            Export Production Excel
                          </Button>

                          {isPlanningMode && (
                            <Button 
                              variant="contained" 
                              startIcon={<PlayArrowRoundedIcon />}
                              onClick={handleStartAllWork}
                              sx={{
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 800,
                                bgcolor: '#059669',
                                color: '#FFFFFF',
                                boxShadow: '0 2px 10px rgba(5, 150, 105, 0.2)',
                                '&:hover': { bgcolor: '#047857' }
                              }}
                            >
                              Send to Production
                            </Button>
                          )}
                        </Box>
                      </Box>

                      <Divider sx={{ borderColor: '#F1F5F9' }} />

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 3 }, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', color: '#B38B36', width: 40, height: 40, borderRadius: 2 }}>
                            <LayersRoundedIcon sx={{ fontSize: 20 }} />
                          </Avatar>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A', lineHeight: 1.1 }}>{projectSlabs?.length || 0}</Typography>
                            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}>Total Slabs</Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', color: '#0284C7', width: 40, height: 40, borderRadius: 2 }}>
                            <Inventory2RoundedIcon sx={{ fontSize: 20 }} />
                          </Avatar>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A', lineHeight: 1.1 }}>
                              {projectSlabs?.reduce((acc: number, s: any) => {
                                const matchedProduct = products?.find(p => s.name.startsWith(p.category));
                                const qty = (s.pieces && s.pieces.length > 0) ? s.pieces.length : 1;
                                return acc + qty;
                              }, 0) || 0}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}>Total Pieces</Typography>
                          </Box>
                        </Box>

                        {/* Packing & Dispatch Flow Summary Cards (Conditional on Required Stages) */}
                        {(() => {
                          const validPieceIdSet = new Set<string>(
                            (projectSlabs || []).flatMap((s: any) => [
                              String(s.id),
                              ...((s.pieces && s.pieces.length > 0) ? s.pieces.map((p: any) => String(p.id)) : [])
                            ])
                          );
                          const validSlabNames = new Set<string>(
                            (projectSlabs || []).map((s: any) => String(s.name || '').trim().toLowerCase()).filter(Boolean)
                          );
                          const isLogMatchingCurrentSlabs = (l: any) => {
                            if (validPieceIdSet.size === 0) return false;
                            const logPIds = Array.isArray(l.pieceIds) ? l.pieceIds.map(String) : [];
                            if (logPIds.length > 0) {
                              return logPIds.some((pid: string) => validPieceIdSet.has(pid));
                            }
                            if (l.slabId && String(l.slabId) !== 'all') {
                              return validPieceIdSet.has(String(l.slabId));
                            }
                            if (l.productId && String(l.productId) !== 'all') {
                              return validPieceIdSet.has(String(l.productId));
                            }
                            const pName = String(l.productName || '').trim().toLowerCase();
                            if (pName && pName !== 'all' && pName !== 'all slabs') {
                              return validSlabNames.has(pName);
                            }
                            return false;
                          };
                          const packingLogsList = (productionLogs || []).filter((l: any) => {
                            if (!(l.stage === 'Packing' || l.stage === 'Packing Work')) return false;
                            if (!(l.approvalStatus === 'approved' || l.approvalStatus === 'completed')) return false;
                            return isLogMatchingCurrentSlabs(l);
                          });
                          const seenPackKeys = new Set<string>();
                          let packedBoxesCount = 0;
                          for (const l of packingLogsList) {
                            const pIdsKey = Array.isArray(l.pieceIds) && l.pieceIds.length > 0 ? l.pieceIds.slice().map(String).sort().join(',') : '';
                            const code = String(l.boxCode || '').trim();
                            const key = pIdsKey ? `${code}_${pIdsKey}` : String(l.id || `${code}_${l.createdAt}`);
                            if (!seenPackKeys.has(key)) {
                              seenPackKeys.add(key);
                              packedBoxesCount += 1;
                            }
                          }
                          const packedPieceIds = new Set(
                            packingLogsList
                              .flatMap((l: any) => Array.isArray(l.pieceIds) ? l.pieceIds.map(String) : [])
                              .filter((pid: string) => validPieceIdSet.has(pid))
                          );
                          const totalPiecesCount = projectSlabs?.reduce((acc: number, s: any) => acc + ((s.pieces && s.pieces.length > 0) ? s.pieces.length : 1), 0) || 0;
                          const isPackingDone = totalPiecesCount > 0 && packedPieceIds.size >= totalPiecesCount;
                          const isPackingStarted = packingLogsList.length > 0;

                          const dispatchLogsList = (productionLogs || []).filter((l: any) => {
                            if (!(l.stage === 'Dispatch' || l.stage === 'Dispatch Work')) return false;
                            if (!(l.approvalStatus === 'approved' || l.approvalStatus === 'completed')) return false;
                            return isLogMatchingCurrentSlabs(l);
                          });
                          const isDispatched = dispatchLogsList.length > 0;

                          return (
                            <>
                              {(hasPackingStage || hasDispatchStage) && (
                                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: '#E2E8F0', display: { xs: 'none', md: 'block' } }} />
                              )}

                              {hasPackingStage && (
                                <Box
                                  onClick={() => navigate(`/projects/${id}/slab/${projectSlabs?.[0]?.id || 'all'}/stage/packing`)}
                                  sx={{
                                    width: { xs: '100%', sm: 'auto' },
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                    p: 0.8,
                                    px: 1.8,
                                    borderRadius: 2.5,
                                    border: '1.5px solid',
                                    borderColor: isPackingDone ? '#A7F3D0' : (isPackingStarted ? '#BAE6FD' : '#E2E8F0'),
                                    bgcolor: isPackingDone ? '#ECFDF5' : (isPackingStarted ? '#F0F9FF' : '#FFFFFF'),
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                    '&:hover': { borderColor: '#0284C7', bgcolor: '#F0F9FF' }
                                  }}
                                >
                                  <Avatar sx={{ 
                                    bgcolor: isPackingDone ? '#DCFCE7' : (isPackingStarted ? '#E0F2FE' : '#F8FAFC'), 
                                    border: '1px solid',
                                    borderColor: isPackingDone ? '#86EFAC' : (isPackingStarted ? '#BAE6FD' : '#E2E8F0'), 
                                    color: isPackingDone ? '#166534' : (isPackingStarted ? '#0284C7' : '#64748B'), 
                                    width: 36, height: 36, borderRadius: 2 
                                  }}>
                                    <Inventory2RoundedIcon sx={{ fontSize: 18 }} />
                                  </Avatar>
                                  <Box>
                                    <Typography variant="caption" sx={{ fontWeight: 800, color: '#0F172A', display: 'block', lineHeight: 1.1 }}>Packing</Typography>
                                    <Typography variant="caption" sx={{ 
                                      color: isPackingDone ? '#166534' : (isPackingStarted ? '#0284C7' : '#64748B'), 
                                      fontWeight: 800, 
                                      fontSize: '0.65rem' 
                                    }}>
                                      {isPackingDone ? 'Completed' : (isPackingStarted ? `${packedBoxesCount} Box(es) Packed` : 'Not Started')}
                                    </Typography>
                                  </Box>
                                </Box>
                              )}

                              {hasPackingStage && hasDispatchStage && (
                                <ArrowForwardRoundedIcon sx={{ color: '#CBD5E1', fontSize: 16, display: { xs: 'none', sm: 'block' } }} />
                              )}

                              {hasDispatchStage && (
                                <Box
                                  onClick={() => navigate(`/projects/${id}/slab/${projectSlabs?.[0]?.id || 'all'}/stage/dispatch`)}
                                  sx={{
                                    width: { xs: '100%', sm: 'auto' },
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                    p: 0.8,
                                    px: 1.8,
                                    borderRadius: 2.5,
                                    border: '1.5px solid',
                                    borderColor: isDispatched ? '#A7F3D0' : '#E2E8F0',
                                    bgcolor: isDispatched ? '#ECFDF5' : '#FFFFFF',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                    '&:hover': { borderColor: '#059669', bgcolor: '#ECFDF5' }
                                  }}
                                >
                                  <Avatar sx={{ 
                                    bgcolor: isDispatched ? '#DCFCE7' : '#F8FAFC', 
                                    border: '1px solid',
                                    borderColor: isDispatched ? '#86EFAC' : '#E2E8F0', 
                                    color: isDispatched ? '#166534' : '#64748B', 
                                    width: 36, height: 36, borderRadius: 2 
                                  }}>
                                    <LocalShippingRoundedIcon sx={{ fontSize: 18 }} />
                                  </Avatar>
                                  <Box>
                                    <Typography variant="caption" sx={{ fontWeight: 800, color: '#0F172A', display: 'block', lineHeight: 1.1 }}>Dispatch</Typography>
                                    <Typography variant="caption" sx={{ 
                                      color: isDispatched ? '#166534' : '#64748B', 
                                      fontWeight: 800, 
                                      fontSize: '0.65rem' 
                                    }}>
                                      {isDispatched ? 'Dispatched' : 'Not Started'}
                                    </Typography>
                                  </Box>
                                </Box>
                              )}

                              {/* Single Work Order Chat Box (Shared with Main Active Work Orders Screen) */}
                              <Box
                                onClick={() => handleOpenChat({ id })}
                                sx={{
                                  ml: { xs: 0, sm: 'auto' },
                                  width: { xs: '100%', sm: 'auto' },
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1.5,
                                  p: 0.8,
                                  px: 2,
                                  borderRadius: 2.5,
                                  border: '1.5px solid #FDE68A',
                                  bgcolor: '#FFFDF9',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s ease',
                                  boxShadow: '0 2px 6px rgba(200, 159, 90, 0.08)',
                                  '&:hover': { borderColor: '#C89F5A', bgcolor: '#FFF4E5' }
                                }}
                              >
                                <Avatar sx={{
                                  bgcolor: '#FEF3C7',
                                  border: '1px solid #FDE68A',
                                  color: '#C89F5A',
                                  width: 36,
                                  height: 36,
                                  borderRadius: 2
                                }}>
                                  <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 18 }} />
                                </Avatar>
                                <Box>
                                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#0F172A', display: 'block', lineHeight: 1.1 }}>
                                    Work Order Chat
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: '#B45309', fontWeight: 800, fontSize: '0.65rem' }}>
                                    Open Chat Box
                                  </Typography>
                                </Box>
                              </Box>
                            </>
                          );
                        })()}
                      </Box>
                    </Paper>

                  {/* Bulk Operations Toolbar */}
                  {selectedSlabIds.length > 0 && (
                    <Box sx={{ p: 1.5, px: 2, mb: 3, borderRadius: 2.5, bgcolor: '#F0F9FF', border: '1px solid #BAE6FD', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, boxShadow: '0 2px 8px rgba(2, 132, 199, 0.08)' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <TuneRoundedIcon sx={{ color: '#0284C7', fontSize: 20 }} />
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#0369A1' }}>
                          Batch Update ({selectedSlabIds.length} Slabs Selected)
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: '#0284C7', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                          Stages to Apply:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {[
                            { key: 'Production', label: 'Production' },
                            { key: 'Bridge Cutting', label: 'Bridge Cutting' },
                            { key: 'Polishing - Honed', label: 'Honed' },
                            { key: 'Polishing - Mirror', label: 'Mirror' },
                            { key: 'Packing', label: 'Packing' },
                            { key: 'Dispatch', label: 'Dispatch' }
                          ].map(stage => {
                            const isChecked = bulkStages.includes(stage.key);
                            return (
                              <Chip
                                key={stage.key}
                                label={stage.label}
                                size="small"
                                onClick={() => {
                                  if (isChecked) {
                                    setBulkStages(bulkStages.filter(s => s !== stage.key && !(stage.key.startsWith('Polishing') && s === 'Polishing')));
                                  } else {
                                    setBulkStages([...bulkStages.filter(s => s !== 'Polishing'), stage.key]);
                                  }
                                }}
                                sx={{
                                  bgcolor: isChecked ? '#0284C7' : '#E0F2FE',
                                  color: isChecked ? '#FFFFFF' : '#0369A1',
                                  fontWeight: 700,
                                  fontSize: '0.7rem',
                                  border: 'none',
                                  cursor: 'pointer',
                                  '&:hover': { bgcolor: isChecked ? '#0369A1' : '#BAE6FD' }
                                }}
                              />
                            );
                          })}
                        </Box>
                        
                        <Button 
                          size="small" 
                          variant="contained" 
                          startIcon={<PlayArrowRoundedIcon sx={{ fontSize: 16 }} />}
                          onClick={handleApplyBulkStages}
                          disabled={isBulkUpdating || bulkStages.length === 0}
                          sx={{ 
                            borderRadius: 1.5, 
                            textTransform: 'none', 
                            fontWeight: 800, 
                            bgcolor: '#0284C7', 
                            color: '#FFFFFF',
                            ml: 1,
                            px: 2,
                            boxShadow: 'none',
                            '&:hover': { bgcolor: '#0369A1' }
                          }}
                        >
                          {isBulkUpdating ? 'Applying...' : 'Apply'}
                        </Button>

                        <Button 
                          size="small" 
                          variant="outlined" 
                          color="error"
                          startIcon={<DeleteIcon sx={{ fontSize: 16 }} />}
                          onClick={handleBulkDeleteSlabs}
                          disabled={isBulkDeleting}
                          sx={{ 
                            borderRadius: 1.5, 
                            textTransform: 'none', 
                            fontWeight: 800, 
                            bgcolor: '#FEF2F2', 
                            color: '#DC2626',
                            borderColor: '#FCA5A5',
                            borderWidth: 1.5,
                            ml: 1,
                            px: 2,
                            boxShadow: 'none',
                            '&:hover': { bgcolor: '#FEE2E2', borderColor: '#EF4444' }
                          }}
                        >
                          {isBulkDeleting ? 'Deleting...' : `Delete Selected (${selectedSlabIds.length})`}
                        </Button>
                      </Box>
                    </Box>
                  )}

                  {/* Filter & Search Bar */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                      <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 170 }, flex: { xs: '1 1 150px', sm: 'none' } }}>
                        <InputLabel sx={{ fontSize: '0.82rem', fontWeight: 600 }}>Slab Category</InputLabel>
                        <Select
                          value={slabCategoryFilter}
                          label="Slab Category"
                          onChange={(e) => setSlabCategoryFilter(e.target.value)}
                          sx={{ borderRadius: 2, bgcolor: '#FFFFFF', fontSize: '0.85rem' }}
                        >
                          <MenuItem value="All">All Categories</MenuItem>
                          {categories.map((cat: string) => (
                            <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <TextField
                        size="small"
                        placeholder="Search slabs (e.g. name, spec)..."
                        value={slabSearchQuery}
                        onChange={(e) => setSlabSearchQuery(e.target.value)}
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
                        sx={{ width: { xs: '100%', sm: 300 } }}
                      />
                    </Box>

                      {(slabSearchQuery || slabCategoryFilter !== 'All') && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          {slabCategoryFilter !== 'All' && (
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<FlashOnRoundedIcon />}
                              onClick={() => setManualApprovalOpen(true)}
                              sx={{
                                bgcolor: '#059669',
                                color: '#FFFFFF',
                                textTransform: 'none',
                                fontWeight: 800,
                                borderRadius: 2,
                                px: 1.75,
                                '&:hover': { bgcolor: '#047857' }
                              }}
                            >
                              Approve {slabCategoryFilter} by Range
                            </Button>
                          )}
                          <Button 
                            size="small" 
                            startIcon={<CloseRoundedIcon />}
                            onClick={() => { setSlabSearchQuery(''); setSlabCategoryFilter('All'); }}
                            sx={{ color: '#64748B', textTransform: 'none', fontWeight: 700 }}
                          >
                            Clear Filters
                          </Button>
                        </Box>
                      )}
                  </Box>

                  {/* Unified Modern Slabs Table (Dynamically shows ONLY active required stages) */}
                  {(() => {
                    const ALL_STAGE_CONFIG = [
                      { key: 'Production', label: 'Production', route: 'production' },
                      { key: 'Bridge Cutting', label: 'Bridge Cutting', route: 'bridge_cutting' },
                      { key: 'Polishing - Honed', label: 'Honed', route: 'polishing' },
                      { key: 'Polishing - Mirror', label: 'Mirror', route: 'polishing' },
                      { key: 'Polishing', label: 'Polishing', route: 'polishing' }
                    ];

                    // Dynamically calculate visible stage columns based on all project slabs
                    const activeStageKeys = new Set<string>();
                    (projectSlabs || []).forEach((s: any) => {
                      const hasSpecificFinish = Array.isArray(s.requiredStages) && s.requiredStages.some((st: string) => st === 'Polishing - Honed' || st === 'Polishing - Mirror');
                      const req = (s.requiredStages && Array.isArray(s.requiredStages) && s.requiredStages.length > 0)
                        ? s.requiredStages.filter((st: string) => !hasSpecificFinish || st !== 'Polishing')
                        : ['Production'];
                      req.forEach((stg: string) => {
                        activeStageKeys.add(stg);
                      });
                    });

                    const visibleProjectStageColumns = isPlanningMode && activeStageKeys.size === 0
                      ? ALL_STAGE_CONFIG
                      : ALL_STAGE_CONFIG.filter(col => activeStageKeys.has(col.key));

                    const columnsToRender = visibleProjectStageColumns.length > 0 ? visibleProjectStageColumns : ALL_STAGE_CONFIG;

                    return (
                      <>
                      {isCompact ? (
                        <Box sx={{ mb: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5, py: 1, mb: 1.5, bgcolor: '#F8FAFC', borderRadius: 2.5, border: '1px solid #E2E8F0' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Checkbox
                                checked={isAllFilteredSelected}
                                indeterminate={isSomeFilteredSelected}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedSlabIds(Array.from(new Set([...selectedSlabIds, ...filteredSlabs.map(s => s.id)])));
                                  } else {
                                    const filteredIds = new Set(filteredSlabs.map(s => s.id));
                                    setSelectedSlabIds(selectedSlabIds.filter(sid => !filteredIds.has(sid)));
                                  }
                                }}
                                sx={{ p: 0.5, '&.Mui-checked': { color: '#1D4ED8' } }}
                              />
                              <Typography variant="caption" sx={{ fontWeight: 800, color: '#334155', textTransform: 'uppercase' }}>
                                Select All ({filteredSlabs.length})
                              </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700 }}>
                              {displayedSlabs.length} shown
                            </Typography>
                          </Box>

                          <Stack spacing={1.5}>
                            {displayedSlabs.map((slab: any, idx: number) => (
                              <SlabRow
                                key={slab.id}
                                variant="card"
                                slab={slab}
                                index={idx}
                                isSelected={selectedSlabIds.includes(slab.id)}
                                onToggleSelect={() => {
                                  if (selectedSlabIds.includes(slab.id)) {
                                    setSelectedSlabIds(selectedSlabIds.filter(sid => sid !== slab.id));
                                  } else {
                                    setSelectedSlabIds([...selectedSlabIds, slab.id]);
                                  }
                                }}
                                onEdit={handleEditSlabClick}
                                onDelete={handleDeleteSlab}
                                products={products}
                                productionLogs={productionLogs || []}
                                isPlanningMode={isPlanningMode}
                                activeStageColumns={columnsToRender}
                                onOpenQuickAction={handleOpenQuickAction}
                                onOpenChat={handleOpenChat}
                                onQuickRevert={handleOpenRevert}
                              />
                            ))}
                            {filteredSlabs.length === 0 && (
                              <Paper elevation={0} sx={{ py: 5, px: 2, textAlign: 'center', borderRadius: 3, border: '1px solid #E2E8F0', color: '#94A3B8' }}>
                                <LayersRoundedIcon sx={{ fontSize: 40, color: '#CBD5E1', mb: 1, display: 'block', mx: 'auto' }} />
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B' }}>
                                  No slabs matching filter
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                                  Tap "Master Maker" or adjust your filters to add/find slabs.
                                </Typography>
                              </Paper>
                            )}
                          </Stack>
                        </Box>
                      ) : (
                      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 3, mb: 3.5, overflowX: 'auto' }}>
                        <Table sx={{ minWidth: 1000 + columnsToRender.length * 80 }}>
                          <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                            <TableRow>
                              <TableCell padding="checkbox" sx={{ pl: 2, py: 1.75 }}>
                                <Checkbox 
                                  checked={isAllFilteredSelected}
                                  indeterminate={isSomeFilteredSelected}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedSlabIds(Array.from(new Set([...selectedSlabIds, ...filteredSlabs.map(s => s.id)])));
                                    } else {
                                      const filteredIds = new Set(filteredSlabs.map(s => s.id));
                                      setSelectedSlabIds(selectedSlabIds.filter(sid => !filteredIds.has(sid)));
                                    }
                                  }}
                                  sx={{ '&.Mui-checked': { color: '#1D4ED8' } }}
                                />
                              </TableCell>
                              <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', py: 1.75, whiteSpace: 'nowrap' }}>
                                Product / Slab Name
                              </TableCell>
                              <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', py: 1.75, whiteSpace: 'nowrap' }}>
                                Original Spec
                              </TableCell>
                              
                              {/* DYNAMIC STAGE HEADERS */}
                              {columnsToRender.map(col => (
                                <TableCell key={col.key} sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', py: 1.75, whiteSpace: 'nowrap' }}>
                                  {col.label}
                                </TableCell>
                              ))}

                              <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', py: 1.75, whiteSpace: 'nowrap' }}>
                                Overall Status
                              </TableCell>
                              <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', py: 1.75, whiteSpace: 'nowrap' }} align="center">
                                Actions
                              </TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {displayedSlabs.map((slab: any, idx: number) => (
                              <SlabRow
                                key={slab.id}
                                slab={slab}
                                index={idx}
                                isSelected={selectedSlabIds.includes(slab.id)}
                                onToggleSelect={() => {
                                  if (selectedSlabIds.includes(slab.id)) {
                                    setSelectedSlabIds(selectedSlabIds.filter(sid => sid !== slab.id));
                                  } else {
                                    setSelectedSlabIds([...selectedSlabIds, slab.id]);
                                  }
                                }}
                                onEdit={handleEditSlabClick}
                                onDelete={handleDeleteSlab}
                                products={products}
                                productionLogs={productionLogs || []}
                                isPlanningMode={isPlanningMode}
                                activeStageColumns={columnsToRender}
                                onOpenQuickAction={handleOpenQuickAction}
                                onOpenChat={handleOpenChat}
                                onQuickRevert={handleOpenRevert}
                              />
                            ))}
                        {filteredSlabs.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={10} align="center" sx={{ py: 6, color: '#94A3B8' }}>
                              <LayersRoundedIcon sx={{ fontSize: 40, color: '#CBD5E1', mb: 1, display: 'block', mx: 'auto' }} />
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B' }}>
                                No slabs matching filter
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                                Click "Sync with Quotation" above to auto-generate slabs or adjust your filters.
                              </Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                      )}

                  {filteredSlabs.length > displayedSlabs.length && (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, mb: 3, px: 1 }}>
                      <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700 }}>
                        Showing {displayedSlabs.length} of {filteredSlabs.length} Slabs
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setVisibleSlabsLimit((prev) => prev + 50)}
                          sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                        >
                          Show Next {Math.min(50, remainingSlabsCount)} Slabs ({remainingSlabsCount} more)
                        </Button>
                        <Button
                          size="small"
                          variant="text"
                          onClick={() => setVisibleSlabsLimit(filteredSlabs.length)}
                          sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, color: '#475569' }}
                        >
                          Show All ({filteredSlabs.length})
                        </Button>
                      </Box>
                    </Box>
                  )}

                  {/* Next Stage (Common for All Slabs) Docked Banner Card (Conditional on Required Stages) */}
                  {(hasPackingStage || hasDispatchStage) && (
                    <Paper 
                      elevation={0} 
                      sx={{ 
                        p: { xs: 2, sm: 2.5 }, 
                        mb: 3.5, 
                        borderRadius: 3.5, 
                        border: '1.5px solid #E2E8F0', 
                        bgcolor: '#FFFFFF', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        flexWrap: 'wrap', 
                        gap: 2, 
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)' 
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 1 }}>
                        Next Stage (Common for All Slabs)
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                        {hasPackingStage && (
                          <Button
                            variant="contained"
                            startIcon={<Inventory2RoundedIcon />}
                            onClick={() => navigate(`/projects/${id}/slab/${projectSlabs?.[0]?.id || 'all'}/stage/packing`)}
                            sx={{
                              bgcolor: '#0284C7',
                              color: '#FFFFFF',
                              fontWeight: 800,
                              px: 3,
                              py: 1.2,
                              borderRadius: 2.5,
                              textTransform: 'none',
                              boxShadow: '0 2px 10px rgba(2, 132, 199, 0.25)',
                              '&:hover': { bgcolor: '#0369A1' }
                            }}
                          >
                            Start Packing ({(() => {
                              let count = 0;
                              (projectSlabs || []).forEach((s: any) => {
                                if (!Array.isArray(s.pieces)) return;
                                const reqStages = (s.requiredStages || ['Production']).filter((st: string) => st !== 'Polishing');
                                const requiresProduction = reqStages.includes('Production') || reqStages.length === 0;
                                const requiresPolishing = reqStages.some((st: string) => st.startsWith('Polishing'));
                                const requiresBridgeCutting = reqStages.includes('Bridge Cutting');

                                const checkPieceStageComplete = (p: any, stagePrefix: string) => {
                                  const hasPieceLog = p.logs && p.logs.some((l: any) =>
                                    l.stage?.startsWith(stagePrefix) &&
                                    (l.status === 'completed' || l.status === 'approved')
                                  );
                                  const hasProdLog = (productionLogs || []).some((l: any) =>
                                    l.approvalStatus === 'approved' &&
                                    l.stage?.startsWith(stagePrefix) &&
                                    Array.isArray(l.pieceIds) && l.pieceIds.includes(p.id)
                                  );
                                  const isDirectStageDone = (!p.logs || p.logs.length === 0) &&
                                    p.stage?.startsWith(stagePrefix) &&
                                    (p.status === 'completed' || p.status === 'approved');
                                  return Boolean(hasPieceLog || hasProdLog || isDirectStageDone);
                                };

                                s.pieces.forEach((p: any) => {
                                  const isProdDone = !requiresProduction || checkPieceStageComplete(p, 'Production');
                                  const isBridgeDone = !requiresBridgeCutting || checkPieceStageComplete(p, 'Bridge Cutting');
                                  const isPolishDone = !requiresPolishing || checkPieceStageComplete(p, 'Polish');
                                  if (isProdDone && isBridgeDone && isPolishDone) {
                                    count++;
                                  }
                                });
                              });
                              return count;
                            })()} Pieces)
                          </Button>
                        )}
                        {hasPackingStage && hasDispatchStage && (
                          <ArrowForwardRoundedIcon sx={{ color: '#CBD5E1', display: { xs: 'none', sm: 'block' } }} />
                        )}
                        {hasDispatchStage && (() => {
                          let readyPiecesCount = 0;
                          let readyStonesCount = 0;
                          (projectSlabs || []).forEach((s: any) => {
                            const reqStages = (s.requiredStages || ['Production']).filter((st: string) => st !== 'Polishing');
                            const requiresProduction = reqStages.includes('Production') || reqStages.length === 0;
                            const requiresPolishing = reqStages.some((st: string) => st.startsWith('Polishing'));
                            const requiresBridgeCutting = reqStages.includes('Bridge Cutting');

                            const checkPieceStageComplete = (p: any, stagePrefix: string) => {
                              const hasPieceLog = p.logs && p.logs.some((l: any) =>
                                l.stage?.startsWith(stagePrefix) &&
                                (l.status === 'completed' || l.status === 'approved')
                              );
                              const hasProdLog = (productionLogs || []).some((l: any) =>
                                l.approvalStatus === 'approved' &&
                                l.stage?.startsWith(stagePrefix) &&
                                Array.isArray(l.pieceIds) && l.pieceIds.includes(p.id)
                              );
                              const isDirectStageDone = (!p.logs || p.logs.length === 0) &&
                                p.stage?.startsWith(stagePrefix) &&
                                (p.status === 'completed' || p.status === 'approved');
                              return Boolean(hasPieceLog || hasProdLog || isDirectStageDone);
                            };

                            if (Array.isArray(s.pieces) && s.pieces.length > 0) {
                              let stoneReady = true;
                              s.pieces.forEach((p: any) => {
                                const isProdDone = !requiresProduction || checkPieceStageComplete(p, 'Production');
                                const isBridgeDone = !requiresBridgeCutting || checkPieceStageComplete(p, 'Bridge Cutting');
                                const isPolishDone = !requiresPolishing || checkPieceStageComplete(p, 'Polish');
                                if (isProdDone && isBridgeDone && isPolishDone) {
                                  readyPiecesCount++;
                                } else {
                                  stoneReady = false;
                                }
                              });
                              if (stoneReady) readyStonesCount++;
                            } else if (s.status === 'completed' || s.status === 'approved') {
                              readyPiecesCount++;
                              readyStonesCount++;
                            }
                          });

                          const isDirectDispatchMode = !hasPackingStage;
                          return (
                            <Button
                              variant="contained"
                              startIcon={<LocalShippingRoundedIcon />}
                              onClick={() => navigate(`/projects/${id}/slab/${projectSlabs?.[0]?.id || 'all'}/stage/dispatch`)}
                              sx={{
                                bgcolor: isDirectDispatchMode ? '#059669' : '#F1F5F9',
                                color: isDirectDispatchMode ? '#FFFFFF' : '#64748B',
                                fontWeight: 800,
                                px: 3,
                                py: 1.2,
                                borderRadius: 2.5,
                                textTransform: 'none',
                                boxShadow: isDirectDispatchMode ? '0 2px 10px rgba(5, 150, 105, 0.25)' : 'none',
                                '&:hover': { bgcolor: isDirectDispatchMode ? '#047857' : '#E2E8F0' }
                              }}
                            >
                              {isDirectDispatchMode
                                ? `Start Direct Dispatch (${readyStonesCount} Stones • ${readyPiecesCount} Pieces)`
                                : 'Dispatch (after packing)'}
                            </Button>
                          );
                        })()}
                      </Box>
                    </Paper>
                  )}
                      </>
                    );
                  })()}

                  {/* Footer Navigation */}
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1.5 }}>
                    {viewingStepOverride !== null ? (
                      <Button 
                        variant="contained" 
                        size="large" 
                        onClick={handleReturnToActive} 
                        sx={{ 
                          width: { xs: '100%', sm: 'auto' },
                          px: 4, 
                          py: 1.3, 
                          borderRadius: 2.5, 
                          bgcolor: '#1E293B', 
                          color: '#FFFFFF',
                          fontWeight: 800, 
                          textTransform: 'none',
                          '&:hover': { bgcolor: '#0F172A' } 
                        }}
                      >
                        Back to Active Work Order
                      </Button>
                    ) : !isPlanningMode ? (
                      <Button 
                        variant="contained" 
                        size="large" 
                        endIcon={<ArrowForwardRoundedIcon />}
                        onClick={async () => {
                          await updateProject({ id: id as string, data: { status: 'completed' } }).unwrap();
                          setActiveStep(5);
                          setViewingStepOverride(null);
                          refetch();
                        }} 
                        sx={{ 
                          width: { xs: '100%', sm: 'auto' },
                          px: { xs: 3, sm: 5 }, 
                          py: 1.3, 
                          borderRadius: 2.5, 
                          bgcolor: '#059669', 
                          color: '#FFFFFF',
                          fontWeight: 800, 
                          fontSize: '1rem',
                          textTransform: 'none',
                          boxShadow: '0 4px 14px rgba(5, 150, 105, 0.25)',
                          '&:hover': { bgcolor: '#047857' } 
                        }}
                      >
                        {hasDispatchStage ? 'Finalize & Send to Dispatch' : 'Finalize & Complete Work Order'}
                      </Button>
                    ) : null}
                  </Box>
                </Paper>
              );
            })()}

          </Box>
        </Box> {/* End of LEFT MAIN COLUMN */}

        {/* RIGHT SIDEBAR (Costs Category for Step 2) */}
        {stepToRender === 2 && (
          <Box sx={{ width: { xs: '100%', lg: 320, xl: 350 }, flexShrink: 0, position: { xs: 'static', lg: 'sticky' }, top: { lg: 24 } }}>

            <Paper elevation={0} sx={{ p: { xs: 2, sm: 3, lg: 4 }, mt: { xs: 1, lg: 10 }, border: '1px solid', borderColor: '#E8E1D5', borderRadius: { xs: 3, sm: 4 }, boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.02)' }}>
              <Typography variant="h6" fontWeight="bold" color="text.primary" mb={1}>Costs Category</Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>Select a category to view and edit its cost estimation.</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {products.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">No products added yet.</Typography>
                ) : (
                  products.map((p, idx) => {
                    const currentCostId = activeCostProductId || products[0].id;
                    const isSelected = p.id === currentCostId;
                    const hasCosts = (quoteDetails[p.id] || []).some((c: any) => c.amount > 0);
                    return (
                      <Box 
                        key={p.id} 
                        onClick={() => {
                          setActiveCostProductId(p.id);
                          if (!quoteDetails[p.id]) {
                            setQuoteDetails(prev => ({ ...prev, [p.id]: getDefaultCosts() }));
                          }
                        }}
                        sx={{ 
                          p: 2, 
                          border: isSelected ? '2px solid' : '1px solid', 
                          borderColor: isSelected ? '#B38B36' : '#E8E1D5', 
                          borderRadius: 3, 
                          bgcolor: isSelected ? '#FFF' : '#FAFAFA',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'all 0.2s ease-in-out',
                          boxShadow: isSelected ? '0 4px 12px rgba(179, 139, 54, 0.15)' : 'none',
                          transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                          '&:hover': { borderColor: '#B38B36', bgcolor: '#FFF', boxShadow: '0 4px 12px rgba(179, 139, 54, 0.1)' }
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 28, height: 28, bgcolor: isSelected ? '#B38B36' : '#E0E0E0', color: isSelected ? '#FFF' : 'text.secondary', fontSize: '0.85rem', fontWeight: 'bold' }}>
                            {idx + 1}
                          </Avatar>
                          <Typography variant="subtitle2" fontWeight={isSelected ? 700 : 500} color={isSelected ? "#333" : "text.secondary"}>{p.category}</Typography>
                        </Box>
                        {hasCosts ? (
                           <CheckCircleIcon fontSize="small" sx={{ color: 'success.main' }} />
                        ) : (
                           <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: isSelected ? '#B38B36' : '#E0E0E0' }} />
                        )}
                      </Box>
                    )
                  })
                )}
              </Box>
            </Paper>

        </Box>
        )}

      </Box>


      {/* CAMERA CAPTURE DIALOG */}
      <Dialog 
        open={isCameraOpen} 
        onClose={stopCamera} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { bgcolor: '#1A1C29', color: '#FFF', borderRadius: { xs: 0, sm: 4 }, border: { xs: 'none', sm: '1px solid #333' } } } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold' }}>
          Take Photo
          <IconButton onClick={stopCamera} sx={{ color: '#FFF', width: 40, height: 40 }}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: { xs: 2, sm: 3 } }}>
          <Box sx={{ 
            width: '100%', 
            maxWidth: 600, 
            bgcolor: '#000', 
            borderRadius: { xs: 2.5, sm: 4 }, 
            overflow: 'hidden',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            mb: 3, position: 'relative'
          }}>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              style={{ width: '100%', height: 'auto', maxHeight: '60dvh', objectFit: 'cover' }} 
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </Box>
          <Button 
            variant="contained" 
            size="large" 
            startIcon={<CameraAltIcon />} 
            onClick={capturePhoto}
            sx={{ 
              width: { xs: '100%', sm: 'auto' },
              bgcolor: '#10B981', color: '#FFF', 
              fontWeight: 'bold', px: 6, py: 1.5, borderRadius: 2,
              '&:hover': { bgcolor: '#059669' }
            }}
          >
            Capture Photo
          </Button>
        </DialogContent>
      </Dialog>
      {/* EDIT DETAILS DIALOG */}
      <Dialog open={isEditDialogOpen} onClose={() => setIsEditDialogOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Edit Enquiry Details</span>
          {isMobile && <IconButton size="small" onClick={() => setIsEditDialogOpen(false)}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 3 }}>
          <TextField 
            label="Date" 
            type="date"
            fullWidth 
            value={editFormData.createdAt}
            onChange={(e) => setEditFormData({...editFormData, createdAt: e.target.value})}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField 
            label="Project / Enquiry Title" 
            fullWidth 
            value={editFormData.name}
            onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
          />
          <TextField 
            label="Client Name" 
            fullWidth 
            value={editFormData.clientName}
            onChange={(e) => setEditFormData({...editFormData, clientName: e.target.value})}
          />
          <TextField 
            label="Contact Number" 
            fullWidth 
            value={editFormData.clientContact}
            onChange={(e) => setEditFormData({...editFormData, clientContact: e.target.value})}
          />
          <TextField 
            label="Location" 
            fullWidth 
            value={editFormData.location}
            onChange={(e) => setEditFormData({...editFormData, location: e.target.value})}
          />
          <TextField 
            label="Lead Source" 
            fullWidth 
            value={editFormData.enquirySource}
            onChange={(e) => setEditFormData({...editFormData, enquirySource: e.target.value})}
          />
          <TextField 
            label="Requirements / Scope of Work" 
            fullWidth 
            multiline 
            rows={4}
            value={editFormData.description}
            onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
          />
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 'bold' }}>Client Photos</Typography>
            
            {/* Grid of existing photos */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
              {editFormData.customerPhoto ? editFormData.customerPhoto.split(',').filter(Boolean).map((photoUrl, idx) => (
                <Box key={idx} sx={{ position: 'relative', width: 80, height: 80, border: '1px solid #CCC', borderRadius: 2, overflow: 'hidden' }}>
                  <img src={photoUrl} alt={`Client Photo ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <IconButton 
                    size="small" 
                    onClick={() => {
                      const photos = editFormData.customerPhoto.split(',').filter(Boolean);
                      const updated = photos.filter((_, i) => i !== idx).join(',');
                      setEditFormData({ ...editFormData, customerPhoto: updated });
                    }}
                    sx={{ position: 'absolute', top: 2, right: 2, bgcolor: 'rgba(255, 255, 255, 0.7)', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } }}
                  >
                    <CloseIcon fontSize="small" sx={{ color: 'error.main' }} />
                  </IconButton>
                </Box>
              )) : null}
            </Box>

            {/* Upload & Take Photo buttons */}
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                component="label"
                disabled={isUploading}
                sx={{ 
                  flex: { xs: '1 1 130px', sm: 'none' },
                  height: 100, 
                  width: { xs: 'auto', sm: 130 }, 
                  border: '1.5px dashed #B38B36', 
                  bgcolor: '#FFFDF5', 
                  borderRadius: 3, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  fontSize: '0.82rem', 
                  color: '#B38B36', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  textTransform: 'none', 
                  fontWeight: '600',
                  boxShadow: '0 2px 8px rgba(179, 139, 54, 0.04)',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': { 
                    borderColor: '#B38B36', 
                    bgcolor: '#FFF4E5', 
                    color: '#B38B36',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(179, 139, 54, 0.15)'
                  } 
                }}
              >
                <CloudUploadIcon sx={{ fontSize: '1.75rem', mb: 0.5, color: '#B38B36' }} />
                {isUploading ? 'Uploading...' : 'Upload Photo'}
                <input
                  type="file"
                  hidden
                  multiple
                  accept="image/*"
                  onChange={async (e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setIsUploading(true);
                      const filesArray = Array.from(e.target.files);
                      const uploadPromises = filesArray.map(async (file) => {
                        const uploadData = new FormData();
                        uploadData.append('files', file);
                        const res = await uploadFiles(uploadData).unwrap();
                        return res.success && res.urls.length > 0 ? res.urls[0] : null;
                      });
                      try {
                        const urls = await Promise.all(uploadPromises);
                        const validUrls = urls.filter((url): url is string => !!url);
                        if (validUrls.length > 0) {
                          const existing = editFormData.customerPhoto ? editFormData.customerPhoto.split(',').filter(Boolean) : [];
                          const updated = [...existing, ...validUrls].join(',');
                          setEditFormData({ ...editFormData, customerPhoto: updated });
                          setSnackbarMessage('Photos uploaded successfully!');
                        }
                      } catch (err) {
                        console.error('Failed to upload client photos', err);
                        setSnackbarMessage('Upload failed');
                      } finally {
                        setIsUploading(false);
                      }
                    }
                  }}
                />
              </Button>
              <Button
                variant="outlined"
                disabled={isUploading}
                onClick={() => startCamera('clientPhoto')}
                sx={{ 
                  flex: { xs: '1 1 130px', sm: 'none' },
                  height: 100, 
                  width: { xs: 'auto', sm: 130 }, 
                  border: '1.5px dashed #B38B36', 
                  bgcolor: '#FFFDF5', 
                  borderRadius: 3, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  fontSize: '0.82rem', 
                  color: '#B38B36', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  textTransform: 'none', 
                  fontWeight: '600',
                  boxShadow: '0 2px 8px rgba(179, 139, 54, 0.04)',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': { 
                    borderColor: '#B38B36', 
                    bgcolor: '#FFF4E5', 
                    color: '#B38B36',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(179, 139, 54, 0.15)'
                  } 
                }}
              >
                <CameraAltIcon sx={{ fontSize: '1.75rem', mb: 0.5, color: '#B38B36' }} />
                Take Photo
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1.5, flexWrap: 'wrap' }}>
          <Button onClick={() => setIsEditDialogOpen(false)} color="inherit" sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={async () => {
            try {
              const dataToUpdate = {
                ...editFormData,
                createdAt: editFormData.createdAt ? new Date(editFormData.createdAt).toISOString() : undefined
              };
              await updateProject({ id: id as string, data: dataToUpdate }).unwrap();
              setIsEditDialogOpen(false);
              refetch();
            } catch (err) {
              console.error(err);
            }
          }} sx={{ width: { xs: '100%', sm: 'auto' } }}>Save Changes</Button>
        </DialogActions>
      </Dialog>

      {/* FILE PREVIEW DIALOG */}
      <Dialog open={!!previewFileUrl} onClose={() => setPreviewFileUrl(null)} maxWidth="lg" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 } } } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, fontWeight: 'bold' }}>
          <span>File Preview</span>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {previewFileUrl && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon />}
                onClick={() => handleDownloadFile(previewFileUrl)}
                sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
              >
                Download
              </Button>
            )}
            <IconButton onClick={() => setPreviewFileUrl(null)} sx={{ width: 40, height: 40 }}><CloseIcon /></IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ height: { xs: 'calc(100dvh - 68px)', sm: '80vh' }, p: 0, bgcolor: '#F5F5F5', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {previewFileUrl && (
            previewFileUrl.toLowerCase().endsWith('.pdf') ? (
              <iframe src={previewFileUrl} title="File Preview" width="100%" height="100%" style={{ border: 'none' }} />
            ) : (
              <img src={previewFileUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            )
          )}
        </DialogContent>
      </Dialog>
      {/* PRODUCT DIALOG */}
      <Dialog open={isProductDialogOpen} onClose={() => setIsProductDialogOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{editingProducts.length === 1 && products.some(p => p.id === editingProducts[0].id) ? 'Edit Product' : 'Add Products'}</span>
          {isMobile && <IconButton size="small" onClick={() => setIsProductDialogOpen(false)}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2.5, sm: 4 }, pt: { xs: 2, sm: 3 }, pb: { xs: 3, sm: 4 }, px: { xs: 2, sm: 3 } }}>
          {editingProducts.map((ep, index) => (
            <Box key={ep.id} sx={{ p: { xs: 2, sm: 3 }, border: '1px solid #EEEEEE', borderRadius: 2.5, bgcolor: '#FAFAFA', position: 'relative' }}>
              {editingProducts.length > 1 && (
                <IconButton 
                  size="small" 
                  color="error" 
                  sx={{ position: 'absolute', top: 8, right: 8 }}
                  onClick={() => handleRemoveRow(index)}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 3 }}>
                <FormControl fullWidth size="small">
                  <Autocomplete
                    freeSolo
                    selectOnFocus
                    clearOnBlur
                    handleHomeEndKeys
                    options={categories}
                    getOptionLabel={(option) => {
                      if (typeof option === 'string') return option;
                      if (option.inputValue) return option.inputValue;
                      return option.name;
                    }}
                    filterOptions={(options, params) => {
                      const filtered = filter(options, params);
                      const { inputValue } = params;
                      const isExisting = options.some((option) => inputValue === option.name);
                      if (inputValue !== '' && !isExisting) {
                        filtered.push({
                          inputValue,
                          name: `Add "${inputValue}"`,
                          isNew: true,
                        });
                      }
                      return filtered;
                    }}
                    value={categories.find((c: any) => c.name === ep.category) || ep.category}
                    onChange={(e, newValue) => {
                      if (typeof newValue === 'string') {
                        handleUpdateEditingProduct(index, 'category', newValue);
                      } else if (newValue && newValue.inputValue) {
                        // User selected "Add 'xxx'"
                        handleUpdateEditingProduct(index, 'category', newValue.inputValue);
                        createCategory({ name: newValue.inputValue });
                      } else if (newValue && newValue.name) {
                        handleUpdateEditingProduct(index, 'category', newValue.name);
                      } else {
                        handleUpdateEditingProduct(index, 'category', '');
                      }
                    }}
                    onInputChange={(e, newInputValue) => handleUpdateEditingProduct(index, 'category', newInputValue)}
                    renderInput={(params) => <TextField {...params} label="Category / Item Name" size="small" />}
                    renderOption={(props, option) => {
                      const { key, ...restProps } = props as any;
                      if (option.isNew) {
                        return (
                          <li key={key} {...restProps} style={{ color: '#B38B36', fontWeight: 'bold' }}>
                            {option.name}
                          </li>
                        );
                      }
                      return (
                        <li key={key} {...restProps} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <span>{option.name}</span>
                          <IconButton 
                            size="small" 
                            color="error"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              if (window.confirm(`Are you sure you want to remove "${option.name}" from the category list?`)) {
                                deleteCategory(option.id);
                              }
                            }}
                          >
                            <RemoveIcon fontSize="small" />
                          </IconButton>
                        </li>
                      );
                    }}
                    fullWidth
                  />
                </FormControl>
                <FormControl fullWidth size="small">
                  <Autocomplete
                    freeSolo
                    selectOnFocus
                    clearOnBlur
                    handleHomeEndKeys
                    options={units}
                    getOptionLabel={(option) => {
                      if (typeof option === 'string') return option;
                      if (option.inputValue) return option.inputValue;
                      return option.name;
                    }}
                    filterOptions={(options, params) => {
                      const filtered = filter(options, params);
                      const { inputValue } = params;
                      const isExisting = options.some((option) => inputValue === option.name);
                      if (inputValue !== '' && !isExisting) {
                        filtered.push({
                          inputValue,
                          name: `Add "${inputValue}"`,
                          isNew: true,
                        });
                      }
                      return filtered;
                    }}
                    value={units.find((u: any) => u.name === ep.unit) || ep.unit}
                    onChange={(e, newValue) => {
                      if (typeof newValue === 'string') {
                        handleUpdateEditingProduct(index, 'unit', newValue);
                      } else if (newValue && newValue.inputValue) {
                        handleUpdateEditingProduct(index, 'unit', newValue.inputValue);
                        createUnit({ name: newValue.inputValue });
                      } else if (newValue && newValue.name) {
                        handleUpdateEditingProduct(index, 'unit', newValue.name);
                      } else {
                        handleUpdateEditingProduct(index, 'unit', '');
                      }
                    }}
                    onInputChange={(e, newInputValue) => handleUpdateEditingProduct(index, 'unit', newInputValue)}
                    renderInput={(params) => <TextField {...params} label="Unit" size="small" />}
                    renderOption={(props, option) => {
                      const { key, ...restProps } = props as any;
                      if (option.isNew) {
                        return (
                          <li key={key} {...restProps} style={{ color: '#B38B36', fontWeight: 'bold' }}>
                            {option.name}
                          </li>
                        );
                      }
                      return (
                        <li key={key} {...restProps} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <span>{option.name}</span>
                          <IconButton 
                            size="small" 
                            color="error"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              if (window.confirm(`Are you sure you want to remove "${option.name}" from the unit list?`)) {
                                deleteUnit(option.id);
                              }
                            }}
                          >
                            <RemoveIcon fontSize="small" />
                          </IconButton>
                        </li>
                      );
                    }}
                    fullWidth
                  />
                </FormControl>
              </Box>

              {/* Product Design Photo Upload/Camera section */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 'bold' }}>Product Design Photo</Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: { xs: 'stretch', sm: 'center' }, flexWrap: 'wrap' }}>
                  {ep.photo && ep.photo.split(',').filter(Boolean).length > 0 ? (
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      {ep.photo.split(',').filter(Boolean).map((photoUrl, photoIdx) => (
                        <Box key={photoIdx} sx={{ position: 'relative', width: 80, height: 80, border: '1px solid #CCC', borderRadius: 2, overflow: 'hidden' }}>
                          <img src={photoUrl} alt="Product Design" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <IconButton 
                            size="small" 
                            onClick={() => {
                              const photos = ep.photo!.split(',').filter(Boolean);
                              const updated = photos.filter((_, i) => i !== photoIdx).join(',');
                              handleUpdateEditingProduct(index, 'photo', updated);
                            }}
                            sx={{ position: 'absolute', top: 2, right: 2, width: 28, height: 28, bgcolor: 'rgba(255, 255, 255, 0.85)', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.95)' } }}
                          >
                            <CloseIcon fontSize="small" sx={{ color: 'error.main' }} />
                          </IconButton>
                        </Box>
                      ))}
                    </Box>
                  ) : null}
                  <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                      <Button
                        variant="outlined"
                        component="label"
                        disabled={isUploading}
                        sx={{ 
                          flex: { xs: '1 1 120px', sm: 'none' },
                          height: 80, 
                          width: { xs: 'auto', sm: 120 }, 
                          border: '1.5px dashed #B38B36', 
                          bgcolor: '#FFFDF5', 
                          borderRadius: 3, 
                          display: 'flex', 
                          flexDirection: 'column', 
                          fontSize: '0.82rem', 
                          color: '#B38B36', 
                          justifyContent: 'center', 
                          alignItems: 'center',
                          textTransform: 'none', 
                          fontWeight: '600',
                          boxShadow: '0 2px 8px rgba(179, 139, 54, 0.04)',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': { 
                            borderColor: '#B38B36', 
                            bgcolor: '#FFF4E5', 
                            color: '#B38B36',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(179, 139, 54, 0.15)'
                          } 
                        }}
                      >
                        <CloudUploadIcon sx={{ fontSize: '1.5rem', mb: 0.5, color: '#B38B36' }} />
                        {isUploading ? 'Uploading...' : 'Upload Photo'}
                        <input
                          type="file"
                          multiple
                          hidden
                          accept="image/*"
                          onChange={async (e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              setIsUploading(true);
                              const filesArray = Array.from(e.target.files);
                              const uploadPromises = filesArray.map(async (file) => {
                                const uploadData = new FormData();
                                uploadData.append('files', file);
                                const res = await uploadFiles(uploadData).unwrap();
                                return res.success && res.urls.length > 0 ? res.urls[0] : null;
                              });
                              try {
                                const urls = await Promise.all(uploadPromises);
                                const validUrls = urls.filter((url): url is string => !!url);
                                if (validUrls.length > 0) {
                                  const existing = ep.photo ? ep.photo.split(',').filter(Boolean) : [];
                                  const updated = [...existing, ...validUrls].join(',');
                                  handleUpdateEditingProduct(index, 'photo', updated);
                                }
                              } catch (err) {
                                console.error('Failed to upload product photos', err);
                                setSnackbarMessage('Upload failed');
                              } finally {
                                setIsUploading(false);
                              }
                            }
                          }}
                        />
                      </Button>
                      <Button
                        variant="outlined"
                        disabled={isUploading}
                        onClick={() => {
                          setCameraProductIndex(index);
                          startCamera('productPhoto');
                        }}
                        sx={{ 
                          flex: { xs: '1 1 120px', sm: 'none' },
                          height: 80, 
                          width: { xs: 'auto', sm: 120 }, 
                          border: '1.5px dashed #B38B36', 
                          bgcolor: '#FFFDF5', 
                          borderRadius: 3, 
                          display: 'flex', 
                          flexDirection: 'column', 
                          fontSize: '0.82rem', 
                          color: '#B38B36', 
                          justifyContent: 'center', 
                          alignItems: 'center',
                          textTransform: 'none', 
                          fontWeight: '600',
                          boxShadow: '0 2px 8px rgba(179, 139, 54, 0.04)',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': { 
                            borderColor: '#B38B36', 
                            bgcolor: '#FFF4E5', 
                            color: '#B38B36',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(179, 139, 54, 0.15)'
                          } 
                        }}
                      >
                        <CameraAltIcon sx={{ fontSize: '1.5rem', mb: 0.5, color: '#B38B36' }} />
                        Take Photo
                      </Button>
                    </Box>
                    {(() => {
                      const u = (ep.unit || '').toLowerCase().trim();
                      if (u === 'pieces' || u === 'piece' || u === 'pcs') {
                        return (
                          <Box sx={{ width: { xs: '100%', sm: 150 }, ml: { xs: 0, sm: 'auto' } }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Dimension In</Typography>
                            <Select 
                              size="small" 
                              fullWidth 
                              value={(ep as any).dimensionUnit || 'inch'} 
                              onChange={e => handleUpdateEditingProduct(index, 'dimensionUnit', e.target.value)}
                            >
                              <MenuItem value="inch">Inches</MenuItem>
                              <MenuItem value="mm">MM</MenuItem>
                              <MenuItem value="sq_ft">Sq. Feet</MenuItem>
                            </Select>
                          </Box>
                        );
                      }
                      return null;
                    })()}
                  </Box>
                </Box>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 4 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Length (L)</Typography>
                  <TextField size="small" type="number" value={ep.length === 0 ? '' : ep.length} onChange={e => handleUpdateEditingProduct(index, 'length', Number(e.target.value))} fullWidth />
                </Grid>
                <Grid size={{ xs: 4 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Width (W)</Typography>
                  <TextField size="small" type="number" value={ep.width === 0 ? '' : ep.width} onChange={e => handleUpdateEditingProduct(index, 'width', Number(e.target.value))} fullWidth />
                </Grid>
                <Grid size={{ xs: 4 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>MM</Typography>
                  <TextField size="small" type="number" value={ep.breadth === 0 ? '' : ep.breadth} onChange={e => handleUpdateEditingProduct(index, 'breadth', Number(e.target.value))} fullWidth />
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 3 }}>
                <TextField 
                  size="small" type="number" 
                  label={(() => {
                    const u = (ep.unit || '').toLowerCase().trim();
                    if (u === 'pieces' || u === 'piece' || u === 'pcs') {
                       const dimU = ((ep as any).dimensionUnit || 'inch').toLowerCase();
                       return dimU === 'per_piece' ? 'Total Pieces' : 'Total Sq.Ft';
                    }
                    if (u.includes('inch') || u === 'mm') return 'Total Sq.Ft';
                    return `Total ${ep.unit || ''}`;
                  })()}
                  value={(() => {
                    const l = ep.length || 0;
                    const w = ep.width || 0;
                    const u = (ep.unit || '').toLowerCase().trim();
                    if (u === 'pieces' || u === 'piece' || u === 'pcs') {
                      const dimU = ((ep as any).dimensionUnit || 'inch').toLowerCase();
                      if (dimU === 'inch') return Number(((l * w) / 144).toFixed(2));
                      if (dimU === 'mm') return Number(((l * w) / 92903.04).toFixed(2));
                      if (dimU === 'sq_ft') return l * w;
                      return 1; // per_piece -> total is 1 unit size? or just leave 1
                    }
                    if (u === 'mm') {
                      return Number(((l * w) / 92903.04).toFixed(2));
                    }
                    return u.includes('inch') ? Number(((l * w) / 144).toFixed(2)) : l * w;
                  })()} 
                  disabled 
                  fullWidth 
                  sx={{ bgcolor: '#f5f5f5' }}
                />
                <TextField 
                  size="small" type="number" 
                  label={(() => {
                    const u = (ep.unit || '').toLowerCase().trim();
                    if (u.includes('inch') || u === 'mm' || u === 'sq_ft' || u.includes('sq.ft') || u.includes('sq') || u.includes('feet')) {
                      return "Rate per Sq. Feet";
                    }
                    if (u === 'pieces' || u === 'piece' || u === 'pcs') {
                      return "Rate (per piece)";
                    }
                    return "Rate (per unit)";
                  })()}
                  value={ep.rate === 0 ? '' : ep.rate} 
                  onChange={e => handleUpdateEditingProduct(index, 'rate', Number(e.target.value))} 
                  fullWidth 
                  slotProps={{ input: { startAdornment: <Typography variant="body2" color="text.secondary" sx={{mr: 0.5}}>₹</Typography> } as any }}
                />
                <TextField 
                  size="small" type="number" 
                  label={(() => {
                    const u = (ep.unit || '').toLowerCase().trim();
                    return (u === 'pieces' || u === 'piece' || u === 'pcs') ? "Quantity (Pieces)" : "No. of Pieces";
                  })()} 
                  value={ep.qty === 0 ? '' : ep.qty} 
                  onChange={e => handleUpdateEditingProduct(index, 'qty', Number(e.target.value))} 
                  fullWidth 
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>Item Amount:</Typography>
                <Typography variant="subtitle1" color="#B38B36" sx={{ fontWeight: 'bold' }}>₹{ep.amount.toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>
          ))}
          
          <Button variant="outlined" sx={{ borderStyle: 'dashed', borderWidth: 2, py: 1.5 }} onClick={handleAddNewRow}>
            + Add Another Item
          </Button>

          <Box sx={{ p: 2, mt: 1, bgcolor: '#FFFDF5', border: '1px solid #E8E1D5', borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="h6" color="text.secondary">Grand Total</Typography>
            <Typography variant="h4" color="#B38B36" sx={{ fontWeight: 'bold', fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
              ₹{editingProducts.reduce((sum, p) => sum + p.amount, 0).toLocaleString('en-IN')}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1.5, bgcolor: '#FAFAFA', flexWrap: 'wrap' }}>
          <Button onClick={() => setIsProductDialogOpen(false)} color="inherit" sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveProducts} sx={{ px: 4, width: { xs: '100%', sm: 'auto' } }}>Save Products</Button>
        </DialogActions>
      </Dialog>



      {/* ADD/EDIT ADDITIONAL COST DIALOG */}
      <Dialog open={isCostDialogOpen} onClose={() => setIsCostDialogOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Manage Cost Items</span>
          {isMobile && <IconButton size="small" onClick={() => setIsCostDialogOpen(false)}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers sx={{ pt: 2, pb: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
             <TextField 
                label="New Cost Item Name (e.g. Custom Polish)" 
                fullWidth 
                size="small"
                value={customCostName} 
                onChange={(e) => setCustomCostName(e.target.value)} 
             />
             <Button 
                variant="contained"
                onClick={() => {
                  if (customCostName.trim() && products.length > 0) {
                    setQuoteDetails(prev => {
                      const newState = { ...prev };
                      const newCostId = `cost_${new Date().getTime()}`;
                      products.forEach(p => {
                         const list = newState[p.id] || getDefaultCosts();
                         newState[p.id] = [
                           ...list,
                           { id: newCostId, name: customCostName.trim(), amount: 0 }
                         ];
                      });
                      return newState;
                    });
                    setCustomCostName('');
                  }
                }}
             >Add Field</Button>
          </Box>

          <Divider sx={{ my: 1 }} />
          <Typography variant="subtitle2" color="text.secondary">Current Cost Items</Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 300, overflowY: 'auto', p: 1 }}>
             {products.length > 0 && (quoteDetails[products[0].id] || getDefaultCosts()).map((item: any) => (
                <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, border: '1px solid #eee', borderRadius: 2 }}>
                   <Typography variant="body2">{item.name}</Typography>
                   <IconButton 
                     size="small" 
                     color="error" 
                     onClick={() => {
                        if (window.confirm(`Are you sure you want to permanently remove "${item.name}" from ALL products?`)) {
                           setQuoteDetails(prev => {
                             const newState = { ...prev };
                             products.forEach(p => {
                               const list = newState[p.id] || [];
                               newState[p.id] = list.filter(c => c.id !== item.id);
                             });
                             return newState;
                           });
                        }
                     }}
                   >
                     <RemoveIcon />
                   </IconButton>
                </Box>
             ))}
          </Box>
        </DialogContent>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button onClick={() => setIsCostDialogOpen(false)} color="inherit">Close</Button>
        </Box>
      </Dialog>

      {/* CREATE SLAB DIALOG */}
      <Dialog 
        open={slabDialogOpen} 
        onClose={() => setSlabDialogOpen(false)} 
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 }, p: { xs: 0, sm: 1 } } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#1E293B', fontSize: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Add New Slab Specification</span>
          {isMobile && <IconButton size="small" onClick={() => setSlabDialogOpen(false)}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2.5 }}>
          <FormControl fullWidth>
            <InputLabel>Link Raw Material (Optional)</InputLabel>
            <Select
              label="Link Raw Material (Optional)"
              value={slabForm.inventoryId}
              onChange={(e) => setSlabForm({ ...slabForm, inventoryId: e.target.value })}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value="" disabled>Select Raw Material</MenuItem>
              {inventoryItems?.filter((i: any) => i.quantity > 0).map((item: any) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.itemName} (Block: {item.blockNumber || 'N/A'}) - Avail: {item.quantity}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField 
            select
            label="Select Slab Category (From Quotation)" 
            fullWidth 
            value={slabForm.name} 
            onChange={(e) => setSlabForm({ ...slabForm, name: e.target.value })} 
            slotProps={{ input: { sx: { borderRadius: 2 } } }}
          >
            {products?.filter(p => !projectSlabs?.some((s: any) => s.name === p.category)).length > 0 ? (
              products.filter(p => !projectSlabs?.some((s: any) => s.name === p.category)).map((p: any) => (
                <MenuItem key={p.id} value={p.category}>{p.category}</MenuItem>
              ))
            ) : (
              <MenuItem value="" disabled>All Categories Added / None Found</MenuItem>
            )}
          </TextField>
          <TextField 
            label="Size / Grid Spec (e.g. 5x2, 10x4)" 
            fullWidth 
            value={slabForm.size} 
            onChange={(e) => setSlabForm({ ...slabForm, size: e.target.value })} 
            slotProps={{ input: { sx: { borderRadius: 2 } } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setSlabDialogOpen(false)} sx={{ color: '#64748B', fontWeight: 700, textTransform: 'none' }}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleCreateSlab} 
            disabled={!slabForm.name}
            sx={{ 
              borderRadius: 2, 
              bgcolor: '#1E293B', 
              color: '#FFFFFF', 
              fontWeight: 800, 
              textTransform: 'none',
              px: 3,
              '&:hover': { bgcolor: '#0F172A' }
            }}
          >
            Add Slab
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT SLAB DIALOG */}
      <Dialog 
        open={editSlabDialogOpen} 
        onClose={() => setEditSlabDialogOpen(false)} 
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 }, p: { xs: 0, sm: 1 } } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#1E293B', fontSize: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Edit Slab Specification</span>
          {isMobile && <IconButton size="small" onClick={() => setEditSlabDialogOpen(false)}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2.5 }}>
          <Autocomplete
            freeSolo
            options={Array.from(new Set([
              ...(products?.map((p: any) => p.category).filter(Boolean) || []),
              ...(projectSlabs?.map((s: any) => s.name).filter(Boolean) || [])
            ]))}
            value={slabForm.name || ''}
            onInputChange={(_e, newInputValue) => {
              setSlabForm({ ...slabForm, name: newInputValue });
            }}
            onChange={(_e, newValue) => {
              setSlabForm({ ...slabForm, name: newValue || '' });
            }}
            renderInput={(params) => (
              <TextField 
                {...params}
                label="Slab Name / Category" 
                placeholder="Type or select slab category"
                fullWidth 
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            )}
          />
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Unit</InputLabel>
                <Select
                  label="Unit"
                  value={editSlabDims.unit || defaultProjectUnit || 'inch'}
                  onChange={(e) => {
                    const u = e.target.value;
                    setEditSlabDims({ ...editSlabDims, unit: u });
                    setDefaultProjectUnit(u);
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="inch">Inches (in)</MenuItem>
                  <MenuItem value="feet">Feet (ft)</MenuItem>
                  <MenuItem value="mm">Millimeters (mm)</MenuItem>
                  <MenuItem value="sq_ft">Sq.Ft</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField 
                label="Length (L)" 
                size="small"
                value={editSlabDims.length} 
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d*\.?\d*$/.test(val)) {
                    setEditSlabDims({ ...editSlabDims, length: val });
                  }
                }} 
                fullWidth 
                slotProps={{ input: { sx: { borderRadius: 2 } } }}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField 
                label="Width (W)" 
                size="small"
                value={editSlabDims.width} 
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d*\.?\d*$/.test(val)) {
                    setEditSlabDims({ ...editSlabDims, width: val });
                  }
                }} 
                fullWidth 
                slotProps={{ input: { sx: { borderRadius: 2 } } }}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField 
                label="Thickness (MM)" 
                size="small"
                value={editSlabDims.thickness} 
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d*\.?\d*$/.test(val)) {
                    setEditSlabDims({ ...editSlabDims, thickness: val });
                  }
                }} 
                fullWidth 
                slotProps={{ input: { sx: { borderRadius: 2 } } }}
              />
            </Grid>
          </Grid>

          {parseFloat(editSlabDims.length) > 0 && parseFloat(editSlabDims.width) > 0 && (() => {
            const calcArea = Math.round((
              editSlabDims.unit === 'feet' || editSlabDims.unit === 'sq_ft'
                ? parseFloat(editSlabDims.length) * parseFloat(editSlabDims.width)
                : editSlabDims.unit === 'mm'
                ? (parseFloat(editSlabDims.length) * parseFloat(editSlabDims.width)) / 92903.04
                : (parseFloat(editSlabDims.length) * parseFloat(editSlabDims.width)) / 144
            ) * 100) / 100;
            const targetSlab = (projectSlabs || []).find((s: any) => s.id === editingSlabId);
            const minRequiredArea = getExistingPiecesAreaForSlab(targetSlab);
            const isBelowMin = minRequiredArea > 0 && calcArea + 0.01 < minRequiredArea;
            return (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, flexWrap: 'wrap' }}>
                {minRequiredArea > 0 && (
                  <Chip
                    size="small"
                    label={`Inside Pieces Area: ${minRequiredArea.toFixed(2)} Sq.Ft (Min Allowed)`}
                    sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', fontWeight: 700 }}
                  />
                )}
                <Chip
                  size="small"
                  label={`Calculated Area: ${calcArea.toFixed(2)} Sq.Ft${isBelowMin ? ' (Too Small!)' : ''}`}
                  sx={{
                    bgcolor: isBelowMin ? '#FEF2F2' : '#FFF4E5',
                    color: isBelowMin ? '#DC2626' : '#B38B36',
                    border: isBelowMin ? '1px solid #FCA5A5' : 'none',
                    fontWeight: 700
                  }}
                />
              </Box>
            );
          })()}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1.5, color: '#1E293B', fontWeight: 800 }}>Required Manufacturing Stages:</Typography>
            <Grid container spacing={1.5}>
              {['Production', 'Bridge Cutting', 'Polishing - Honed', 'Polishing - Mirror', 'Packing', 'Dispatch'].map(stage => {
                const isSelected = slabForm.requiredStages?.includes(stage) || false;
                return (
                  <Grid size={{ xs: 6, sm: 4 }} key={stage}>
                    <Box
                      onClick={() => {
                        let newStages;
                        if (!isSelected) {
                          newStages = [...(slabForm.requiredStages || []).filter(s => s !== 'Polishing'), stage];
                        } else {
                          newStages = (slabForm.requiredStages || []).filter(s => s !== stage && s !== 'Polishing');
                        }
                        setSlabForm({ ...slabForm, requiredStages: newStages });
                      }}
                      sx={{
                        p: 1.25,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: isSelected ? '#86EFAC' : '#E2E8F0',
                        bgcolor: isSelected ? '#F0FDF4' : '#F8FAFC',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        transition: 'all 0.15s ease',
                        '&:hover': { borderColor: '#16A34A', bgcolor: '#DCFCE7' }
                      }}
                    >
                      <Checkbox 
                        size="small"
                        checked={isSelected}
                        sx={{ p: 0, '&.Mui-checked': { color: '#16A34A' } }}
                      />
                      <Typography variant="body2" sx={{ fontWeight: 700, color: isSelected ? '#166534' : '#64748B', fontSize: '0.78rem' }}>
                        {formatStageDisplayLabel(stage)}
                      </Typography>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setEditSlabDialogOpen(false)} sx={{ color: '#64748B', fontWeight: 700, textTransform: 'none' }}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleUpdateSlab} 
            disabled={!slabForm.name}
            sx={{ 
              borderRadius: 2, 
              bgcolor: '#1E293B', 
              color: '#FFFFFF', 
              fontWeight: 800, 
              textTransform: 'none',
              px: 3,
              '&:hover': { bgcolor: '#0F172A' }
            }}
          >
            Update Slab
          </Button>
        </DialogActions>
      </Dialog>

      {/* BLOCKED EDIT SLAB DIALOG */}
      <Dialog
        open={Boolean(blockedEditSlab)}
        onClose={() => setBlockedEditSlab(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 3.5, p: 1 } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningAmberRoundedIcon sx={{ color: '#DC2626', fontSize: 28 }} />
          Pieces Exist in Slab
        </DialogTitle>
        <DialogContent dividers sx={{ py: 2.5 }}>
          <Typography variant="body1" sx={{ fontWeight: 700, color: '#1E293B', mb: 1.5, fontSize: '1rem' }}>
            Cannot Edit Slab Specification
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6, mb: 2 }}>
            This slab already has custom pieces created inside it. To change the slab size, unit, or dimensions, please delete the inside pieces first.
          </Typography>
          {blockedEditSlab && (
            <Box sx={{ p: 1.75, bgcolor: '#FEF2F2', borderRadius: 2.5, border: '1px solid #FECACA' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#991B1B' }}>
                Slab: {blockedEditSlab.name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#B91C1C', fontWeight: 600 }}>
                Total Inside Pieces: {blockedEditSlab.pieces?.length || 0}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button 
            onClick={() => setBlockedEditSlab(null)} 
            sx={{ color: '#64748B', fontWeight: 700, textTransform: 'none' }}
          >
            Cancel
          </Button>
          {blockedEditSlab && (
            <Button
              variant="contained"
              onClick={() => {
                const sId = blockedEditSlab.id;
                setBlockedEditSlab(null);
                navigate(`/projects/${id}/slab/${sId}/stage/production`);
              }}
              sx={{ 
                bgcolor: '#DC2626', 
                '&:hover': { bgcolor: '#B91C1C' }, 
                fontWeight: 800, 
                textTransform: 'none',
                borderRadius: 2,
                px: 2.5
              }}
            >
              Open Slab Pieces
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* RESERVE MATERIAL DIALOG */}
      <Dialog 
        open={reserveDialogOpen} 
        onClose={() => setReserveDialogOpen(false)} 
        maxWidth="xs" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 }, p: { xs: 0, sm: 1 } } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#1E293B' }}>Reserve Raw Material</DialogTitle>
        <DialogContent dividers sx={{ pt: 2.5 }}>
          {selectedInventoryItem && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2.5, border: '1px solid #E2E8F0' }}>
                <Typography variant="body2" sx={{ color: '#64748B' }}>
                  Selected: <strong style={{ color: '#1E293B' }}>{selectedInventoryItem.itemName}</strong> (Block: {selectedInventoryItem.blockNumber || 'N/A'})
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
                  Available Stock: <strong style={{ color: '#059669' }}>{selectedInventoryItem.quantity} {selectedInventoryItem.unit}</strong>
                </Typography>
              </Box>
              <TextField 
                label={`Quantity to Reserve (${selectedInventoryItem.unit})`} 
                type="number" 
                fullWidth 
                value={reserveQty}
                onChange={(e) => setReserveQty(e.target.value)}
                autoFocus
                slotProps={{ input: { sx: { borderRadius: 2 } } }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setReserveDialogOpen(false)} sx={{ color: '#64748B', fontWeight: 700, textTransform: 'none' }}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={() => {
              if (reserveQty && !isNaN(Number(reserveQty))) {
                reserveMaterial({ 
                  projectId: id as string, 
                  data: { 
                    inventoryId: selectedInventoryItem.id, 
                    quantity: Number(reserveQty), 
                    cost: selectedInventoryItem.costPerUnit * Number(reserveQty) 
                  } 
                }).unwrap().then(() => {
                  refetchMaterials();
                  setReserveDialogOpen(false);
                  setSnackbarMessage('Material reserved successfully!');
                }).catch(() => {
                  setSnackbarMessage('Failed to reserve material. Not enough stock?');
                  setReserveDialogOpen(false);
                });
              }
            }}
            sx={{ 
              borderRadius: 2, 
              bgcolor: '#059669', 
              color: '#FFFFFF', 
              fontWeight: 800, 
              textTransform: 'none',
              px: 3,
              '&:hover': { bgcolor: '#047857' }
            }}
          >
            Confirm Reserve
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT DRAWING DIALOG */}
      {/* EDIT DRAWING DIALOG */}
      <Dialog 
        open={isEditDrawingOpen} 
        onClose={() => !isUploading && setIsEditDrawingOpen(false)} 
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 }, p: { xs: 0, sm: 1 } } } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#1E293B', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Edit Drawing / Image</span>
          {editDrawingFileUrl && (
            <Button
              size="small"
              startIcon={<DownloadIcon />}
              onClick={() => handleDownloadFile(editDrawingFileUrl, editDrawingTitle)}
              sx={{ textTransform: 'none', fontWeight: 700 }}
            >
              Download
            </Button>
          )}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2.5 }}>
          {/* Current File Preview */}
          {editDrawingFileUrl && (
            <Box sx={{ 
              width: '100%', 
              height: 180, 
              borderRadius: 2.5, 
              overflow: 'hidden', 
              bgcolor: '#F8FAFC', 
              border: '1px solid #E2E8F0', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              position: 'relative'
            }}>
              {editDrawingFileUrl.toLowerCase().endsWith('.pdf') ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                  <PictureAsPdfRoundedIcon sx={{ fontSize: 48, color: '#DC2626' }} />
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B' }}>PDF Document</Typography>
                </Box>
              ) : (
                <img src={editDrawingFileUrl} alt="Drawing Preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              )}
            </Box>
          )}

          {/* Replace file action */}
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              component="label"
              size="small"
              disabled={isUploading}
              startIcon={<CloudUploadIcon />}
              sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 700 }}
            >
              {isUploading ? 'Uploading...' : 'Replace File / Image'}
              <input
                type="file"
                hidden
                accept="image/*,.pdf,.dwg"
                onChange={async (e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setIsUploading(true);
                    const formData = new FormData();
                    formData.append('files', e.target.files[0]);
                    try {
                      const res = await uploadFiles(formData).unwrap();
                      if (res.success && res.urls.length > 0) {
                        setEditDrawingFileUrl(res.urls[0]);
                        setSnackbarMessage('New image selected! Click "Save Changes" to update.');
                      }
                    } catch {
                      setSnackbarMessage('Failed to upload replacement file');
                    } finally {
                      setIsUploading(false);
                      e.target.value = '';
                    }
                  }
                }}
              />
            </Button>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              Select a new file to replace the existing design.
            </Typography>
          </Box>

          <TextField 
            label="Drawing Title" 
            fullWidth 
            value={editDrawingTitle} 
            onChange={(e) => setEditDrawingTitle(e.target.value)} 
            slotProps={{ input: { sx: { borderRadius: 2 } } }}
          />
          <TextField 
            label="Comments / Engineering Notes" 
            fullWidth 
            multiline 
            rows={3} 
            value={editDrawingComments} 
            onChange={(e) => setEditDrawingComments(e.target.value)} 
            slotProps={{ input: { sx: { borderRadius: 2 } } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setIsEditDrawingOpen(false)} disabled={isUploading} sx={{ color: '#64748B', fontWeight: 700, textTransform: 'none' }}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleSaveDrawingEdit}
            disabled={isUploading}
            sx={{ 
              borderRadius: 2, 
              bgcolor: '#1E293B', 
              color: '#FFFFFF', 
              fontWeight: 800, 
              textTransform: 'none',
              px: 3,
              '&:hover': { bgcolor: '#0F172A' }
            }}
          >
            {isUploading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* STANDARD TERMS DIALOG */}
      <Dialog open={isTermsDialogOpen} onClose={() => setIsTermsDialogOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Select Terms and Conditions</span>
          {isMobile && <IconButton size="small" onClick={() => setIsTermsDialogOpen(false)}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1, maxHeight: { xs: 'none', sm: '60vh' } }}>
            {STANDARD_TERMS.map((term, index) => {
              const isSelected = selectedTerms.includes(term);
              return (
                <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', p: 1, '&:hover': { bgcolor: '#f5f5f5' }, borderRadius: 1 }}>
                  <Checkbox 
                    checked={isSelected}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTerms([...selectedTerms, term]);
                        if (!quotationTerms.find((t: any) => t.text === term)) {
                          addQuotationTerm({ text: term });
                        }
                      } else {
                        setSelectedTerms(selectedTerms.filter(t => t !== term));
                      }
                    }}
                    sx={{ mt: -1 }}
                  />
                  <Typography variant="body2" sx={{ ml: 1, mt: 0.5 }}>{term}</Typography>
                </Box>
              );
            })}
          </Box>
        </DialogContent>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', bgcolor: '#FAFAFA' }}>
          <Button variant="contained" onClick={() => setIsTermsDialogOpen(false)}>Done</Button>
        </Box>
      </Dialog>

            {/* MASTER MAKER BULK SLABS & REPLICATION DIALOG */}
      {/* MASTER MAKER BULK SLABS & REPLICATION DIALOG */}
      <Dialog 
        open={masterMakerOpen} 
        onClose={() => setMasterMakerOpen(false)} 
        maxWidth="lg" 
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 4 }, maxHeight: { xs: '100dvh', sm: '92vh' } } } }}
      >
        <DialogTitle sx={{ p: { xs: 2, sm: 3 }, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, borderBottom: '1px solid #F1F5F9', bgcolor: '#FDFBF7' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
            <Box sx={{ p: 1, bgcolor: '#FFFDF5', color: '#B38B36', border: '1px solid #FDE68A', borderRadius: 2.5, display: 'flex', flexShrink: 0 }}>
              <AutoAwesomeRoundedIcon fontSize="medium" />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                Master Maker — Slab Pieces & Specs Replicator
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                Apply pieces and dimensional specifications from one configured slab across other project slabs in a range (e.g. Slab 12 to 15).
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setMasterMakerOpen(false)} size="small" sx={{ bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        {/* MODE NAVIGATION TABS */}
        <Box sx={{ px: { xs: 1, sm: 3 }, bgcolor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
          <Tabs
            value={masterMakerTab}
            onChange={(_, v) => setMasterMakerTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              minHeight: 48,
              '& .MuiTab-root': { textTransform: 'none', fontWeight: 800, fontSize: { xs: '0.8rem', sm: '0.85rem' }, minHeight: 48 }
            }}
          >
            <Tab
              value="replicate"
              icon={<LayersRoundedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label="⚡ Replicate Template to Existing Slabs"
            />
            <Tab
              value="create"
              icon={<AutoAwesomeRoundedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label="+ Create New Slabs From Scratch"
            />
          </Tabs>
        </Box>

        <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
          {masterMakerTab === 'replicate' ? (
            /* TAB 1: REPLICATE TO EXISTING SLABS RANGE */
            (() => {
              const sourceSlab = (projectSlabs || []).find((s: any) => s.id === masterSourceSlabId);
              const sourcePiecesCount = sourceSlab?.pieces?.length || 0;

              const targetSlabsList = (projectSlabs || []).filter((s: any, idx: number) => {
                if (s.id === masterSourceSlabId) return false;
                if (masterTargetMode === 'checkboxes') {
                  return masterSelectedTargetIds.includes(s.id);
                }
                const match = s.name.match(/\d+$/);
                const num = match ? parseInt(match[0], 10) : (idx + 1);
                const fromN = masterFromSlabNum.trim() === '' ? 0 : (parseInt(masterFromSlabNum, 10) || 0);
                const toN = masterToSlabNum.trim() === '' ? Infinity : (parseInt(masterToSlabNum, 10) || Infinity);
                return num >= fromN && num <= toN;
              });

              return (
                <Box>
                  {/* STEP 1: SELECT SOURCE SLAB */}
                  <Paper elevation={0} sx={{ p: 2.5, mb: 3, bgcolor: '#F8FAFC', borderRadius: 3, border: '1px solid #E2E8F0' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#334155', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LayersRoundedIcon sx={{ fontSize: 20, color: '#B38B36' }} /> Step 1: Select Master Template Slab (Source)
                    </Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        value={masterSourceSlabId}
                        displayEmpty
                        onChange={(e) => {
                          const targetId = e.target.value;
                          setMasterSourceSlabId(targetId);
                          const slab = (projectSlabs || []).find((s: any) => s.id === targetId);
                          if (slab) {
                            initMasterMakerFromSlab(slab, masterCopiesCount);
                          }
                        }}
                        sx={{ bgcolor: '#FFFFFF', borderRadius: 2, fontWeight: 700 }}
                      >
                        <MenuItem value="">
                          <em>-- Choose Master Slab (with pieces configured) --</em>
                        </MenuItem>
                        {(projectSlabs || []).map((s: any, sIdx: number) => {
                          const match = s.name.match(/\d+$/);
                          const num = match ? match[0] : (sIdx + 1);
                          return (
                            <MenuItem key={s.id} value={s.id}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A' }}>
                                  #{num} — {s.name || 'Unnamed Slab'}
                                </Typography>
                                <Chip 
                                  size="small" 
                                  label={`${s.pieces?.length || 0} Pieces Inside`} 
                                  color={(s.pieces?.length || 0) > 1 ? 'primary' : 'default'}
                                  sx={{ fontWeight: 700, fontSize: '0.72rem', height: 22 }}
                                />
                              </Box>
                            </MenuItem>
                          );
                        })}
                      </Select>
                    </FormControl>

                    {sourceSlab && (
                      <Box sx={{ mt: 2, p: 1.5, bgcolor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CheckCircleRoundedIcon sx={{ color: '#059669', fontSize: 20 }} />
                          <Typography variant="body2" sx={{ fontWeight: 800, color: '#065F46' }}>
                            Source: {sourceSlab.name} ({sourcePiecesCount} Pieces configured • Spec: {sourceSlab.size || 'Standard'})
                          </Typography>
                        </Box>
                        <Chip 
                          label={`Stages: ${getSlabAllowedStages(sourceSlab).join(' → ')}`} 
                          size="small" 
                          sx={{ bgcolor: '#FFFFFF', color: '#065F46', fontWeight: 700, fontSize: '0.7rem' }}
                        />
                      </Box>
                    )}
                  </Paper>

                  {/* STEP 2: CHOOSE TARGET SLABS RANGE OR SELECTION */}
                  <Paper elevation={0} sx={{ p: 2.5, mb: 3, bgcolor: '#FFFFFF', borderRadius: 3, border: '1px solid #E2E8F0' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#334155', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TuneRoundedIcon sx={{ fontSize: 20, color: '#0284C7' }} /> Step 2: Choose Target Slabs (Kahan se Kahan tak apply karna hai)
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                        <Button
                          size="small"
                          variant={masterTargetMode === 'range' ? 'contained' : 'outlined'}
                          onClick={() => setMasterTargetMode('range')}
                          sx={{ flex: { xs: '1 1 auto', sm: 'none' }, borderRadius: 2, textTransform: 'none', fontWeight: 700, fontSize: '0.75rem' }}
                        >
                          Slab Number Range
                        </Button>
                        <Button
                          size="small"
                          variant={masterTargetMode === 'checkboxes' ? 'contained' : 'outlined'}
                          onClick={() => setMasterTargetMode('checkboxes')}
                          sx={{ flex: { xs: '1 1 auto', sm: 'none' }, borderRadius: 2, textTransform: 'none', fontWeight: 700, fontSize: '0.75rem' }}
                        >
                          Pick Specific Slabs
                        </Button>
                      </Box>
                    </Box>

                    {masterTargetMode === 'range' ? (
                      <Box>
                        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                          <Grid size={{ xs: 12, sm: 5 }}>
                            <TextField
                              fullWidth
                              size="small"
                              label="From Slab Number (e.g. 12)"
                              placeholder="e.g. 12"
                              value={masterFromSlabNum}
                              onChange={(e) => setMasterFromSlabNum(e.target.value.replace(/[^0-9]/g, ''))}
                              onFocus={(e) => e.target.select()}
                              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                              sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                            />
                          </Grid>

                          <Grid size={{ xs: 12, sm: 2 }} sx={{ textAlign: 'center' }}>
                            <Typography variant="body2" sx={{ fontWeight: 800, color: '#64748B' }}>
                              TO
                            </Typography>
                          </Grid>

                          <Grid size={{ xs: 12, sm: 5 }}>
                            <TextField
                              fullWidth
                              size="small"
                              label="To Slab Number (e.g. 15)"
                              placeholder="e.g. 15"
                              value={masterToSlabNum}
                              onChange={(e) => setMasterToSlabNum(e.target.value.replace(/[^0-9]/g, ''))}
                              onFocus={(e) => e.target.select()}
                              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                              sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                            />
                          </Grid>
                        </Grid>

                        <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                          <Button
                            size="small"
                            onClick={() => {
                              const match = sourceSlab?.name?.match(/\d+$/);
                              const curr = match ? parseInt(match[0], 10) : 1;
                              setMasterFromSlabNum(curr + 1);
                              setMasterToSlabNum((projectSlabs || []).length);
                            }}
                            sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.75rem', bgcolor: '#EFF6FF', color: '#1D4ED8' }}
                          >
                            ⚡ Apply to All Remaining Slabs (#{Number(sourceSlab?.name?.match(/\d+$/)?.[0] || 1) + 1} to #{(projectSlabs || []).length})
                          </Button>
                          <Button
                            size="small"
                            onClick={() => {
                              setMasterFromSlabNum(1);
                              setMasterToSlabNum((projectSlabs || []).length);
                            }}
                            sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.75rem', bgcolor: '#F1F5F9', color: '#475569' }}
                          >
                            All Slabs (#1 to #{(projectSlabs || []).length})
                          </Button>
                        </Box>
                      </Box>
                    ) : (
                      <Box sx={{ maxHeight: 200, overflowY: 'auto', p: 1, bgcolor: '#FAFAFA', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                        <Grid container spacing={1}>
                          {(projectSlabs || []).filter((s: any) => s.id !== masterSourceSlabId).map((s: any) => {
                            const isSelected = masterSelectedTargetIds.includes(s.id);
                            return (
                              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={s.id}>
                                <Box
                                  onClick={() => {
                                    if (isSelected) setMasterSelectedTargetIds(masterSelectedTargetIds.filter(id => id !== s.id));
                                    else setMasterSelectedTargetIds([...masterSelectedTargetIds, s.id]);
                                  }}
                                  sx={{
                                    p: 1,
                                    borderRadius: 1.5,
                                    border: '1px solid',
                                    borderColor: isSelected ? '#3B82F6' : '#E2E8F0',
                                    bgcolor: isSelected ? '#EFF6FF' : '#FFFFFF',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Checkbox size="small" checked={isSelected} sx={{ p: 0 }} />
                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{s.name}</Typography>
                                  </Box>
                                  <Chip size="small" label={`${s.pieces?.length || 0} pcs`} sx={{ fontSize: '0.68rem', height: 20 }} />
                                </Box>
                              </Grid>
                            );
                          })}
                        </Grid>
                      </Box>
                    )}
                  </Paper>

                  {/* STEP 3: PREVIEW TARGET SLABS */}
                  <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #BAE6FD', bgcolor: '#F0F9FF' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AutoAwesomeRoundedIcon sx={{ color: '#0284C7', fontSize: 20 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0369A1' }}>
                          Preview: {targetSlabsList.length} Target Slabs to be Updated with {sourcePiecesCount} Pieces each
                        </Typography>
                      </Box>
                      <Chip 
                        size="small" 
                        label={`Total Generated Pieces: ${targetSlabsList.length * sourcePiecesCount}`} 
                        sx={{ bgcolor: '#0284C7', color: '#FFFFFF', fontWeight: 800 }}
                      />
                    </Box>

                    {isMobile ? (
                      <Stack spacing={1.25} sx={{ maxHeight: 300, overflowY: 'auto' }}>
                        {targetSlabsList.map((ts: any) => (
                          <Card key={ts.id} elevation={0} sx={{ p: 1.5, borderRadius: 2, border: '1px solid #BAE6FD', bgcolor: '#FFFFFF' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A' }}>{ts.name}</Typography>
                              <Chip size="small" label={`${ts.pieces?.length || 0} pcs currently`} sx={{ fontSize: '0.7rem', height: 20 }} />
                            </Box>
                            <Chip
                              size="small"
                              label={`→ ${sourcePiecesCount} Sub-Pieces (${ts.name}.1 to ${ts.name}.${sourcePiecesCount})`}
                              color="success"
                              sx={{ mt: 0.75, fontWeight: 800, fontSize: '0.72rem', height: 'auto', maxWidth: '100%', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 } }}
                            />
                            <Typography variant="caption" sx={{ display: 'block', color: '#475569', fontWeight: 600, mt: 0.75 }}>
                              Spec: {sourceSlab?.size || 'Standard Spec'}
                            </Typography>
                            <Typography variant="caption" sx={{ display: 'block', color: '#059669', fontWeight: 700, mt: 0.25 }}>
                              {((sourceSlab?.requiredStages && sourceSlab.requiredStages.length > 0) ? sourceSlab.requiredStages : (ts?.requiredStages || ['Production', 'Polishing', 'Packing', 'Dispatch'])).map(formatStageDisplayLabel).join(' → ')}
                            </Typography>
                          </Card>
                        ))}
                        {targetSlabsList.length === 0 && (
                          <Paper elevation={0} sx={{ p: 3, textAlign: 'center', color: '#94A3B8', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                            No target slabs match the selected range. Adjust "From" and "To" numbers above.
                          </Paper>
                        )}
                      </Stack>
                    ) : (
                    <TableContainer sx={{ maxHeight: 260, border: '1px solid #E2E8F0', borderRadius: 2.5, bgcolor: '#FFFFFF', overflowX: 'auto' }}>
                      <Table size="small" stickyHeader sx={{ minWidth: 620 }}>
                        <TableHead>
                          <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                            <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Target Slab Name</TableCell>
                            <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Current Pieces</TableCell>
                            <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>New Pieces to Apply</TableCell>
                            <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Specs & Size to Copy</TableCell>
                            <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Stages</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {targetSlabsList.map((ts: any) => (
                            <TableRow key={ts.id} hover>
                              <TableCell sx={{ py: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A' }}>{ts.name}</Typography>
                              </TableCell>
                              <TableCell sx={{ py: 1 }}>
                                <Chip size="small" label={`${ts.pieces?.length || 0} pcs`} sx={{ fontSize: '0.7rem', height: 20 }} />
                              </TableCell>
                              <TableCell sx={{ py: 1 }}>
                                <Chip 
                                  size="small" 
                                  label={`→ ${sourcePiecesCount} Sub-Pieces (${ts.name}.1 to ${ts.name}.${sourcePiecesCount})`} 
                                  color="success" 
                                  sx={{ fontWeight: 800, fontSize: '0.72rem', height: 22 }}
                                />
                              </TableCell>
                              <TableCell sx={{ py: 1 }}>
                                <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>
                                  {sourceSlab?.size || 'Standard Spec'}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ py: 1 }}>
                                <Typography variant="caption" sx={{ color: '#059669', fontWeight: 700 }}>
                                  {((sourceSlab?.requiredStages && sourceSlab.requiredStages.length > 0) ? sourceSlab.requiredStages : (ts?.requiredStages || ['Production', 'Polishing', 'Packing', 'Dispatch'])).map(formatStageDisplayLabel).join(' → ')}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                          {targetSlabsList.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={5} align="center" sx={{ py: 4, color: '#94A3B8' }}>
                                No target slabs match the selected range. Please adjust the "From" and "To" numbers above.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    )}
                  </Paper>
                </Box>
              );
            })()
          ) : (
            /* TAB 2: CREATE NEW SLABS FROM SCRATCH */
            <Box>
              <Paper elevation={0} sx={{ p: 2.5, mb: 3, bgcolor: '#FFFFFF', borderRadius: 3, border: '1px solid #E2E8F0' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#334155', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TuneRoundedIcon sx={{ fontSize: 20, color: '#0284C7' }} /> Create New Slabs in Planning Table
                </Typography>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      label="Quantity of Slabs to Create *"
                      value={masterCopiesCount}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*$/.test(val)) {
                          setMasterCopiesCount(val);
                          generateMasterMatrixPreview(masterBaseName, val, masterLength, masterWidth, masterThickness, masterUnit, masterRequiredStages, masterSourceSlab);
                        }
                      }}
                      slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                      sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Base Slab Name *"
                      value={masterBaseName}
                      onChange={(e) => {
                        const base = e.target.value;
                        setMasterBaseName(base);
                        generateMasterMatrixPreview(base, masterCopiesCount, masterLength, masterWidth, masterThickness, masterUnit, masterRequiredStages, masterSourceSlab);
                      }}
                      placeholder="e.g. Stone or Slab"
                      sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                    />
                  </Grid>

                  <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Unit</InputLabel>
                      <Select
                        value={masterUnit || defaultProjectUnit || 'inch'}
                        label="Unit"
                        onChange={(e) => {
                          const u = e.target.value;
                          setMasterUnit(u);
                          setDefaultProjectUnit(u);
                          generateMasterMatrixPreview(masterBaseName, masterCopiesCount, masterLength, masterWidth, masterThickness, u, masterRequiredStages, masterSourceSlab);
                        }}
                        sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                      >
                        <MenuItem value="inch">Inches (in)</MenuItem>
                        <MenuItem value="feet">Feet (ft)</MenuItem>
                        <MenuItem value="mm">Millimeters (mm)</MenuItem>
                        <MenuItem value="sq_ft">Sq.Ft</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      label="Length"
                      value={masterLength}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*\.?\d*$/.test(val)) {
                          setMasterLength(val);
                          generateMasterMatrixPreview(masterBaseName, masterCopiesCount, val, masterWidth, masterThickness, masterUnit, masterRequiredStages, masterSourceSlab);
                        }
                      }}
                      slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                      sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                    />
                  </Grid>

                  <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      label="Width"
                      value={masterWidth}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*\.?\d*$/.test(val)) {
                          setMasterWidth(val);
                          generateMasterMatrixPreview(masterBaseName, masterCopiesCount, masterLength, val, masterThickness, masterUnit, masterRequiredStages, masterSourceSlab);
                        }
                      }}
                      slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                      sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                    />
                  </Grid>

                  <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      label="Thickness MM"
                      value={masterThickness}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*\.?\d*$/.test(val)) {
                          setMasterThickness(val);
                          generateMasterMatrixPreview(masterBaseName, masterCopiesCount, masterLength, masterWidth, val, masterUnit, masterRequiredStages, masterSourceSlab);
                        }
                      }}
                      slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                      sx={{ bgcolor: '#FAFAFA', borderRadius: 2 }}
                    />
                  </Grid>
                </Grid>
              </Paper>

              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #FDE68A', bgcolor: '#FFFDF5' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#92400E' }}>
                    Preview: {masterGeneratedMatrix.length} New Slabs to Create
                  </Typography>
                </Box>
                {isMobile ? (
                  <Stack spacing={1.25} sx={{ maxHeight: 300, overflowY: 'auto' }}>
                    {masterGeneratedMatrix.map((p, idx) => (
                      <Card key={idx} elevation={0} sx={{ p: 1.5, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Chip size="small" label={`Slab #${p.slabNumber}`} sx={{ fontWeight: 700, fontSize: '0.72rem' }} />
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#92400E' }}>
                            {p.area} Sq.Ft ({p.unit})
                          </Typography>
                        </Box>
                        <TextField
                          size="small"
                          label="Slab Name"
                          value={p.name}
                          onChange={(e) => {
                            const newName = e.target.value;
                            setMasterGeneratedMatrix(prev => prev.map((item, i) => i === idx ? { ...item, name: newName } : item));
                          }}
                          fullWidth
                        />
                        <Typography variant="caption" sx={{ display: 'block', color: '#64748B', mt: 0.75 }}>
                          Dims: {p.length} × {p.width} | {p.thickness}mm
                        </Typography>
                      </Card>
                    ))}
                  </Stack>
                ) : (
                <TableContainer sx={{ maxHeight: 260, border: '1px solid #E2E8F0', borderRadius: 2.5, bgcolor: '#FFFFFF', overflowX: 'auto' }}>
                  <Table size="small" stickyHeader sx={{ minWidth: 540 }}>
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                        <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Slab Name</TableCell>
                        <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Slab #</TableCell>
                        <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Unit</TableCell>
                        <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Dimensions</TableCell>
                        <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Area</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {masterGeneratedMatrix.map((p, idx) => (
                        <TableRow key={idx} hover>
                          <TableCell sx={{ py: 0.75 }}>
                            <TextField 
                              size="small"
                              value={p.name}
                              onChange={(e) => {
                                const newName = e.target.value;
                                setMasterGeneratedMatrix(prev => prev.map((item, i) => i === idx ? { ...item, name: newName } : item));
                              }}
                              fullWidth
                              slotProps={{ input: { sx: { height: 32, fontSize: '0.85rem' } } }}
                            />
                          </TableCell>
                          <TableCell sx={{ py: 0.75 }}>#{p.slabNumber}</TableCell>
                          <TableCell sx={{ py: 0.75 }}>{p.unit}</TableCell>
                          <TableCell sx={{ py: 0.75 }}>{p.length} x {p.width} | {p.thickness}mm</TableCell>
                          <TableCell sx={{ py: 0.75 }}>{p.area} Sq.Ft</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                )}
              </Paper>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: 2, borderTop: '1px solid #F1F5F9', bgcolor: '#FDFBF7', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Button onClick={() => setMasterMakerOpen(false)} color="inherit" sx={{ fontWeight: 700, width: { xs: '100%', sm: 'auto' } }}>
            Cancel
          </Button>

          {masterMakerTab === 'replicate' ? (
            <Button
              variant="contained"
              disabled={isReplicatingTemplate}
              startIcon={isReplicatingTemplate ? <CircularProgress size={18} color="inherit" /> : <LayersRoundedIcon />}
              onClick={handleApplyTemplateToSlabs}
              sx={{
                width: { xs: '100%', sm: 'auto' },
                borderRadius: 2.5,
                textTransform: 'none',
                fontWeight: 800,
                fontSize: { xs: '0.88rem', sm: '0.95rem' },
                px: 3.5,
                py: 1.1,
                bgcolor: '#B38B36',
                color: '#FFFFFF',
                boxShadow: '0 4px 14px rgba(179, 139, 54, 0.3)',
                '&:hover': { bgcolor: '#967226' }
              }}
            >
              {isReplicatingTemplate ? 'Replicating Pieces to Slabs...' : '⚡ Replicate Template Pieces to Target Slabs'}
            </Button>
          ) : (
            <Button
              variant="contained"
              disabled={masterGeneratedMatrix.length === 0 || isBulkCreatingSlabs}
              startIcon={isBulkCreatingSlabs ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeRoundedIcon />}
              onClick={handleSaveMasterMakerPieces}
              sx={{
                width: { xs: '100%', sm: 'auto' },
                borderRadius: 2.5,
                textTransform: 'none',
                fontWeight: 800,
                fontSize: { xs: '0.88rem', sm: '0.95rem' },
                px: 3.5,
                py: 1.1,
                bgcolor: '#0284C7',
                color: '#FFFFFF',
                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)',
                '&:hover': { bgcolor: '#0369A1' }
              }}
            >
              {isBulkCreatingSlabs ? 'Creating Slabs...' : `Generate & Add (${masterGeneratedMatrix.length} Slabs to Table)`}
            </Button>
          )}
        </DialogActions>
      </Dialog>

            {/* Quick Action Dialog (+ / Edit Piece) */}
      <QuickPieceActionDialog
        key={`quick_${quickActionSlab?.id}_${quickActionMode}_${isQuickActionOpen}`}
        open={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        slab={quickActionSlab}
        mode={quickActionMode}
        onSuccess={(msg) => {
          setSnackbarMessage(msg);
          refetchSlabs();
          refetchProduction();
        }}
        onError={(err) => setSnackbarMessage(err)}
      />

      {/* Revert Piece Dialog (- Action) */}
      <RevertPieceDialog
        key={`revert_${revertSlab?.id}_${isRevertOpen}`}
        open={isRevertOpen}
        onClose={() => {
          setIsRevertOpen(false);
          setRevertSlab(null);
        }}
        slab={revertSlab}
        onSuccess={(msg) => {
          setSnackbarMessage(msg);
          refetchSlabs();
        }}
        onError={(err) => setSnackbarMessage(err)}
      />

      {/* Project-Scoped Manual Direct Approval Dialog */}
      <Dialog
        open={manualApprovalOpen}
        onClose={() => {
          setManualApprovalOpen(false);
          refetchSlabs();
          refetchProduction();
        }}
        maxWidth="xl"
        fullWidth
        fullScreen={isMobile}
        slotProps={{
          paper: {
            sx: {
              borderRadius: { xs: 0, sm: 4 },
              maxHeight: { xs: '100dvh', sm: '92vh' },
              height: { xs: '100dvh', sm: '90vh' },
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto'
            }
          }
        }}
      >
        {manualApprovalOpen && (
          <React.Suspense fallback={<Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>}>
            <ManualApproval
              initialProjectId={id}
              initialCategory={slabCategoryFilter}
              isDialog
              onClose={() => {
                setManualApprovalOpen(false);
                refetchSlabs();
                refetchProduction();
              }}
            />
          </React.Suspense>
        )}
      </Dialog>

      {/* Project Material Planning Modal (Change 10: Right next to Master Maker) */}
      {materialPlanningOpen && (
        <React.Suspense fallback={null}>
          <MaterialPlanningModal
            open={materialPlanningOpen}
            onClose={() => {
              setMaterialPlanningOpen(false);
              refetchMaterials();
              refetchSlabs();
            }}
            initialProjectId={id}
          />
        </React.Suspense>
      )}

      {/* Product Chat Drawer */}
      <ProductChatDrawer
        open={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        slab={chatSlab}
        projectId={id}
        projectName={`${project?.projectId ? `[${project.projectId}] ` : ''}${project?.name || ''}`}
      />

      <Snackbar
        autoHideDuration={4000}
        onClose={() => setSnackbarMessage('')}
        message={snackbarMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
};

export default ProjectDetails;
