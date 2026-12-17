import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  TablePagination,
  IconButton,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  LinearProgress,
  Tooltip,
  InputAdornment,
  Card,
  Skeleton,
  Tabs,
  Tab,
  Stack
} from '@mui/material';
import { useResponsive } from '../utils/responsive';

// Icons
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import WorkIcon from '@mui/icons-material/Work';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { calculateOrderProgress } from '../utils/progressCalculator';
import * as XLSX from 'xlsx';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import { ProductChatDrawer } from '../components/Production/ProductChatDrawer';

export const calculateProjectWorkSize = (project: any): string => {
  if (!project) return '-';

  // 1. Check slabs / pieces first (Reverse Integration from configured slabs & Master Maker)
  if (project.slabs && Array.isArray(project.slabs) && project.slabs.length > 0) {
    let totalSqFt = 0;
    project.slabs.forEach((slab: any) => {
      // Check explicit Sq.Ft in slab.size e.g. "(4.17 Sq.Ft)"
      if (slab.size) {
        const explicitSqFtMatch = String(slab.size).match(/([\d\.]+)\s*Sq\.?Ft/i);
        if (explicitSqFtMatch) {
          totalSqFt += parseFloat(explicitSqFtMatch[1]);
          return;
        }
      }
      // Or check pieces inside slab
      const pList = slab.pieces || [];
      if (pList.length > 0) {
        let slabPiecesSqFt = 0;
        pList.forEach((p: any) => {
          const str = p.size || '';
          const explicitMatch = str.match(/([\d\.]+)\s*Sq\.?Ft/i);
          if (explicitMatch) {
            slabPiecesSqFt += parseFloat(explicitMatch[1]);
            return;
          }
          const dimsPart = (str.split('|')[0] || '').toLowerCase();
          const lMatch = dimsPart.match(/(\d+(?:\.\d+)?)\s*L/i) || dimsPart.match(/(\d+(?:\.\d+)?)/);
          const wMatch = dimsPart.match(/(\d+(?:\.\d+)?)\s*W/i) || dimsPart.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
          if (lMatch && wMatch) {
            const l = parseFloat(lMatch[1]);
            const w = parseFloat(wMatch[1]);
            if (dimsPart.includes('feet') || dimsPart.includes('ft')) {
              slabPiecesSqFt += l * w;
            } else if (dimsPart.includes('mm')) {
              slabPiecesSqFt += (l * w) / 92903.04;
            } else {
              slabPiecesSqFt += (l * w) / 144;
            }
          }
        });
        if (slabPiecesSqFt > 0) {
          totalSqFt += slabPiecesSqFt;
          return;
        }
      }
      // Or calculate from slab.size dimensions
      if (slab.size) {
        const dimsPart = (String(slab.size).split('|')[0] || '').toLowerCase();
        const lMatch = dimsPart.match(/(\d+(?:\.\d+)?)\s*L/i) || dimsPart.match(/(\d+(?:\.\d+)?)/);
        const wMatch = dimsPart.match(/(\d+(?:\.\d+)?)\s*W/i) || dimsPart.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
        if (lMatch && wMatch) {
          const l = parseFloat(lMatch[1]);
          const w = parseFloat(wMatch[1]);
          if (dimsPart.includes('feet') || dimsPart.includes('ft')) {
            totalSqFt += l * w;
          } else if (dimsPart.includes('mm')) {
            totalSqFt += (l * w) / 92903.04;
          } else {
            totalSqFt += (l * w) / 144;
          }
        }
      }
    });
    if (totalSqFt > 0) {
      return `${totalSqFt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Sq.Ft`;
    }
  }

  // 2. Check products array directly on project (from quotation / creation if slabs not generated)
  if (project.products && Array.isArray(project.products) && project.products.length > 0) {
    let totalSqFt = 0;
    project.products.forEach((prod: any) => {
      const l = Number(prod.length) || 0;
      const w = Number(prod.width) || 0;
      const qty = Number(prod.qty || prod.quantity) || 1;
      const u = (prod.unit || 'inch').toLowerCase().trim();
      let sqftPerUnit = 0;
      if (u.includes('pieces') || u.includes('piece') || u.includes('pcs')) {
        const dimU = (prod.dimensionUnit || 'inch').toLowerCase().trim();
        if (dimU === 'mm' || dimU.includes('milli')) sqftPerUnit = (l * w) / 92903.04;
        else if (dimU.includes('sq') || dimU.includes('ft') || dimU.includes('feet')) sqftPerUnit = l * w;
        else sqftPerUnit = (l * w) > 0 ? (l * w) / 144 : 1;
      } else if (u.includes('inch')) {
        sqftPerUnit = (l * w) / 144;
      } else if (u === 'mm' || u.includes('millimeter')) {
        sqftPerUnit = (l * w) / 92903.04;
      } else if (u.includes('sq_ft') || u.includes('sqft') || u.includes('ft') || u.includes('feet')) {
        sqftPerUnit = l * w;
      } else {
        sqftPerUnit = (l * w) / 144;
      }
      totalSqFt += sqftPerUnit * qty;
    });
    if (totalSqFt > 0) {
      return `${totalSqFt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Sq.Ft`;
    }
  }

  // 3. Check quotations array if present
  if (project.quotations && project.quotations.length > 0) {
    const q = project.quotations[0];
    if (q.products && Array.isArray(q.products) && q.products.length > 0) {
      let totalSqFt = 0;
      q.products.forEach((prod: any) => {
        const l = Number(prod.length) || 0;
        const w = Number(prod.width) || 0;
        const qty = Number(prod.qty || prod.quantity) || 1;
        const u = (prod.unit || 'inch').toLowerCase().trim();
        let sqftPerUnit = 0;
        if (u.includes('pieces') || u.includes('piece') || u.includes('pcs')) {
          const dimU = (prod.dimensionUnit || 'inch').toLowerCase().trim();
          if (dimU === 'mm' || dimU.includes('milli')) sqftPerUnit = (l * w) / 92903.04;
          else if (dimU.includes('sq') || dimU.includes('ft') || dimU.includes('feet')) sqftPerUnit = l * w;
          else sqftPerUnit = (l * w) > 0 ? (l * w) / 144 : 1;
        } else if (u.includes('inch')) {
          sqftPerUnit = (l * w) / 144;
        } else if (u === 'mm' || u.includes('millimeter')) {
          sqftPerUnit = (l * w) / 92903.04;
        } else if (u.includes('sq_ft') || u.includes('sqft') || u.includes('ft') || u.includes('feet')) {
          sqftPerUnit = l * w;
        } else {
          sqftPerUnit = (l * w) / 144;
        }
        totalSqFt += sqftPerUnit * qty;
      });
      if (totalSqFt > 0) {
        return `${totalSqFt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Sq.Ft`;
      }
    }
  }

  return '-';
};

import {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useCreateSlabMutation,
  useCreateQuotationMutation
} from '../store/apiSlice';

export const parseSafeDate = (dInput: any): Date | null => {
  if (!dInput) return null;
  const d = new Date(dInput);
  if (isNaN(d.getTime())) return null;
  if (d.getFullYear() < 100) {
    d.setFullYear(d.getFullYear() + 2000);
  }
  return d;
};

const Projects: React.FC = () => {
  const { isMobile, isCompact } = useResponsive();
  const navigate = useNavigate();
  const { data: projects, isLoading, isError, refetch } = useGetProjectsQuery(undefined, {
    refetchOnMountOrArgChange: true
  });
  const [createProject] = useCreateProjectMutation();
  const [updateProject] = useUpdateProjectMutation();
  const [deleteProject] = useDeleteProjectMutation();
  const [createSlab] = useCreateSlabMutation();
  const [createQuotation] = useCreateQuotationMutation();

  const [open, setOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const { data: freshEditingProject } = useGetProjectByIdQuery(editingProjectId as string, {
    skip: !open || !editingProjectId,
    refetchOnMountOrArgChange: true
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSlab, setChatSlab] = useState<any>(null);
  const [chatProjectId, setChatProjectId] = useState<string>('');
  const [chatProjectName, setChatProjectName] = useState<string>('');

  const handleOpenChat = (e: React.MouseEvent, project: any) => {
    e.stopPropagation();
    const projSlabs = Array.isArray(project.slabs) ? project.slabs : [];
    const slabNames = projSlabs.map((s: any) => s?.name).filter(Boolean);
    const slabSummary =
      slabNames.length > 0
        ? `${slabNames.length} ${slabNames.length === 1 ? 'Slab' : 'Slabs'}: ${slabNames.slice(0, 4).join(', ')}${slabNames.length > 4 ? ` +${slabNames.length - 4} more` : ''}`
        : 'Work Order Discussion';

    setChatSlab({
      id: project.id,
      projectId: project.id,
      name: project.clientName || project.name || project.projectId || 'Work Order',
      clientName: project.clientName || project.name || 'Work Order Chat',
      customerPhoto: project.customerPhoto || '',
      size: slabSummary
    });
    setChatProjectId(project.id);
    setChatProjectName(`${project.projectId ? `[${project.projectId}] ` : ''}${project.name || 'Work Order'}`);
    setChatOpen(true);
  };
  const [formData, setFormData] = useState<any>({
    name: '',
    clientName: '',
    description: '',
    status: 'work_order',
    totalPieces: 0,
    products: [{ name: '', length: '', width: '', thickness: '', unit: 'pieces', dimensionUnit: 'inch' }],
    deliveryDate: '',
    startDate: '',
    deadline: '',
    clientHandle: ''
  });

  const projectsData = projects;

  const populateFormFromProject = (project: any) => {
    let loadedProducts: any[] = [];
    const quoteProducts: any[] = Array.isArray(project.quotations?.[0]?.products) && project.quotations[0].products.length > 0
      ? project.quotations[0].products
      : (Array.isArray(project.products) ? project.products : []);
    const matchedQuoteIds = new Set<string>();

    if (Array.isArray(project.slabs) && project.slabs.length > 0) {
      loadedProducts = project.slabs.map((s: any) => {
        let length = '';
        let width = '';
        let thickness = '';
        let dimensionUnit = 'inch';
        if (s.size) {
          const dimsPart = (s.size.split('|')[0].split('(')[0] || '').toLowerCase();
          const lMatch = s.size.match(/(\d+(?:\.\d+)?)\s*L/i) || dimsPart.match(/(\d+(?:\.\d+)?)/);
          const wMatch = s.size.match(/(\d+(?:\.\d+)?)\s*W/i) || dimsPart.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
          const tMatch = s.size.match(/\|\s*(\d+(?:\.\d+)?)\s*MM/i) || s.size.match(/(\d+(?:\.\d+)?)\s*MM/i);
          if (lMatch) length = lMatch[1];
          if (wMatch) width = wMatch[1];
          if (tMatch) thickness = tMatch[1];
          if (dimsPart.includes('inch') || dimsPart.includes('"')) dimensionUnit = 'inch';
          else if (dimsPart.includes('feet') || /\bft\b/.test(dimsPart) || dimsPart.includes("'") || dimsPart.includes('sq_ft') || dimsPart.includes('sqft')) dimensionUnit = 'sq_ft';
          else if (/\bmm\b/.test(dimsPart)) dimensionUnit = 'mm';
          else if (s.dimensionUnit) dimensionUnit = s.dimensionUnit;
        }

        const matchedQuoteProd = quoteProducts.find((qp: any) =>
          qp.id === s.id ||
          qp.slabId === s.id ||
          (qp.productName || qp.category || qp.name || '').trim().toLowerCase() === (s.name || '').trim().toLowerCase()
        );
        if (matchedQuoteProd?.id) {
          matchedQuoteIds.add(matchedQuoteProd.id);
        }

        const existingUnit = (matchedQuoteProd?.unit || '').trim();
        const resolvedUnit = (existingUnit && existingUnit.toLowerCase() !== 'pieces' && existingUnit.toLowerCase() !== 'piece' && existingUnit.toLowerCase() !== 'pcs')
          ? existingUnit
          : (dimensionUnit === 'sq_ft' ? 'Sq. Ft' : (dimensionUnit === 'mm' ? 'MM' : dimensionUnit));

        return {
          id: s.id,
          name: s.name || '',
          length: length || (matchedQuoteProd?.length ? String(matchedQuoteProd.length) : ''),
          width: width || (matchedQuoteProd?.width ? String(matchedQuoteProd.width) : ''),
          thickness: thickness || (matchedQuoteProd?.breadth ? String(matchedQuoteProd.breadth) : (matchedQuoteProd?.thickness ? String(matchedQuoteProd.thickness) : '')),
          unit: resolvedUnit,
          dimensionUnit: dimensionUnit || matchedQuoteProd?.dimensionUnit || 'inch',
          qty: matchedQuoteProd?.qty || 1,
          rate: matchedQuoteProd?.rate || 0,
          amount: matchedQuoteProd?.amount || 0,
          photo: matchedQuoteProd?.photo
        };
      });
    }

    // Also include any quotation products from Costing & Quotation not yet in loadedProducts
    quoteProducts.forEach((p: any) => {
      const pName = (p.productName || p.category || p.name || '').trim();
      if (!pName) return;
      const alreadyLoaded = loadedProducts.some((lp: any) =>
        (p.id && lp.id === p.id) ||
        lp.name.trim().toLowerCase() === pName.toLowerCase() ||
        lp.name.trim().toLowerCase().startsWith(pName.toLowerCase() + ' ')
      );
      if (!alreadyLoaded && (!p.id || !matchedQuoteIds.has(p.id))) {
        const u = (p.unit || 'pieces').toLowerCase().trim();
        const isPieces = u === 'pieces' || u === 'piece' || u === 'pcs' || !u;
        loadedProducts.push({
          id: p.id,
          name: pName,
          length: p.length ? String(p.length) : '',
          width: p.width ? String(p.width) : '',
          thickness: p.breadth ? String(p.breadth) : (p.thickness ? String(p.thickness) : ''),
          unit: p.unit || 'pieces',
          dimensionUnit: p.dimensionUnit || (isPieces ? 'inch' : u),
          qty: p.qty || 1,
          rate: p.rate || 0,
          amount: p.amount || 0,
          photo: p.photo
        });
      }
    });

    if (loadedProducts.length === 0) {
      loadedProducts = [{ name: '', length: '', width: '', thickness: '', unit: 'pieces', dimensionUnit: 'inch', qty: 1 }];
    }

    setFormData({
      name: project.name || '',
      clientName: project.clientName || '',
      description: project.description || '',
      status: project.status || 'production',
      totalPieces: loadedProducts.length || project.totalPieces || 0,
      products: loadedProducts,
      deliveryDate: project.deliveryDate ? new Date(project.deliveryDate).toISOString().split('T')[0] : '',
      startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
      deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
      clientHandle: project.clientHandle || ''
    });
  };

  React.useEffect(() => {
    if (open && editingProjectId && freshEditingProject && freshEditingProject.id === editingProjectId) {
      populateFormFromProject(freshEditingProject);
    }
  }, [open, editingProjectId, freshEditingProject]);

  const handleOpen = (project?: any) => {
    if (project && project.id) {
      setEditingProjectId(project.id);
      populateFormFromProject(project);
    } else {
      setEditingProjectId(null);
      setFormData({
        name: '',
        clientName: '',
        description: '',
        status: 'production',
        totalPieces: 0,
        products: [{ name: '', length: '', width: '', thickness: '', unit: 'pieces', dimensionUnit: 'inch' }],
        deliveryDate: '',
        startDate: new Date().toISOString().split('T')[0],
        deadline: '',
        clientHandle: ''
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingProjectId(null);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.clientName.trim()) {
      alert('Please provide Project Name and Client Name.');
      return;
    }
    try {
      const existingProject = freshEditingProject || projectsData?.find((p: any) => p.id === editingProjectId);
      if (editingProjectId && existingProject) {
        const rawValidProducts = (formData.products || []).filter((p: any) => p.name && p.name.trim());
        const validProducts: any[] = [];
        for (const p of rawValidProducts) {
          const u = (p.unit || 'pieces').toLowerCase().trim();
          const isPcs = u === 'pieces' || u === 'piece' || u === 'pcs';
          const count = isPcs ? Math.max(1, parseInt(String(p.qty || 1), 10) || 1) : 1;
          if (!p.id && count > 1) {
            for (let k = 1; k <= count; k++) {
              validProducts.push({ ...p, name: `${p.name.trim()} ${k}`, qty: 1 });
            }
          } else {
            validProducts.push({ ...p, qty: count });
          }
        }
        const existingSlabsList: any[] = Array.isArray(existingProject.slabs) ? existingProject.slabs : [];
        for (const prod of validProducts) {
          const matchedSlab = existingSlabsList.find((s: any) =>
            (prod.id && s.id === prod.id) ||
            String(s.name || '').trim().toLowerCase() === String(prod.name || '').trim().toLowerCase()
          );
          if (matchedSlab && Array.isArray(matchedSlab.pieces) && matchedSlab.pieces.length > 0) {
            const isSingleFullSlab = matchedSlab.pieces.length === 1 && String(matchedSlab.pieces[0]?.productName || '').includes('(Full Slab)');
            if (!isSingleFullSlab) {
              const piecesArea = Math.round(matchedSlab.pieces.reduce((acc: number, p: any) => {
                const str = String(p.size || '');
                const expMatch = str.match(/([\d.]+)\s*Sq\.?Ft/i);
                if (expMatch) return acc + (parseFloat(expMatch[1]) || 0);
                const dimsPart = (str.split('|')[0] || '').toLowerCase();
                const lM = dimsPart.match(/(\d+(?:\.\d+)?)\s*L/i) || dimsPart.match(/(\d+(?:\.\d+)?)/);
                const wM = dimsPart.match(/(\d+(?:\.\d+)?)\s*W/i) || dimsPart.match(/[xX*×]\s*(\d+(?:\.\d+)?)/);
                if (lM && wM) {
                  const pl = parseFloat(lM[1]) || 0;
                  const pw = parseFloat(wM[1]) || 0;
                  if (dimsPart.includes('feet') || dimsPart.includes('ft') || dimsPart.includes('sq')) return acc + (pl * pw);
                  if (dimsPart.includes('mm')) return acc + ((pl * pw) / 92903.04);
                  return acc + ((pl * pw) / 144);
                }
                return acc;
              }, 0) * 100) / 100;

              const u = (prod.unit || 'inch').toLowerCase().trim();
              const isPieces = u === 'pieces' || u === 'piece' || u === 'pcs' || !u;
              const dimU = isPieces ? (prod.dimensionUnit || 'inch').toLowerCase().trim() : u;
              const isFt = dimU.includes('sq') || dimU.includes('feet') || dimU.includes('ft');
              const isMM = dimU === 'mm' || dimU.includes('millimeter');
              const l = parseFloat(prod.length) || 0;
              const w = parseFloat(prod.width) || 0;
              const newSlabArea = Math.round((isFt ? (l * w) : isMM ? ((l * w) / 92903.04) : ((l * w) / 144)) * 100) / 100;

              if (piecesArea > 0 && newSlabArea > 0 && newSlabArea + 0.01 < piecesArea) {
                alert(
                  `Cannot reduce "${prod.name}" size to ${newSlabArea.toFixed(2)} Sq.Ft!\n` +
                  `Inside pieces already have a total area of ${piecesArea.toFixed(2)} Sq.Ft.\n` +
                  `You can increase the size or keep it at least ${piecesArea.toFixed(2)} Sq.Ft.`
                );
                return;
              }
            }
          }
        }
        const parseDateSafe = (val: any) => {
          if (!val) return null;
          const str = String(val).trim();
          if (!str) return null;
          const parts = str.split(/[-/]/);
          if (parts.length === 3 && parts[2].length === 4) {
            const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
            return isNaN(d.getTime()) ? null : d.toISOString();
          }
          const d = new Date(str);
          return isNaN(d.getTime()) ? null : d.toISOString();
        };

        const totalPiecesCount = validProducts.reduce((sum: number, p: any) => sum + Math.max(1, parseInt(String(p.qty || 1), 10) || 1), 0);
        await updateProject({
          id: editingProjectId,
          data: {
            name: formData.name,
            clientName: formData.clientName,
            clientHandle: formData.clientHandle,
            description: formData.description,
            status: formData.status || existingProject.status || 'production',
            totalPieces: totalPiecesCount || parseInt(formData.totalPieces) || 0,
            deliveryDate: parseDateSafe(formData.deliveryDate),
            startDate: parseDateSafe(formData.startDate),
            deadline: parseDateSafe(formData.deadline),
            products: validProducts
          }
        }).unwrap();
        localStorage.removeItem(`quoteProducts_${editingProjectId}`);
        refetch();
        handleClose();
        return;
      } else {
        const parseDateSafe = (val: any) => {
          if (!val) return undefined;
          const str = String(val).trim();
          if (!str) return undefined;
          const parts = str.split(/[-/]/);
          if (parts.length === 3 && parts[2].length === 4) {
            const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
            return isNaN(d.getTime()) ? undefined : d.toISOString();
          }
          const d = new Date(str);
          return isNaN(d.getTime()) ? undefined : d.toISOString();
        };

        const validProducts = (formData.products || []).filter((prod: any) => prod.name && prod.name.trim());
        const totalPiecesCount = validProducts.reduce((sum: number, p: any) => sum + Math.max(1, parseInt(String(p.qty || 1), 10) || 1), 0);
        const createdProject = await createProject({
          ...formData,
          totalPieces: totalPiecesCount,
          projectId: `U-A-${Math.floor(100 + Math.random() * 900)}`,
          status: 'production',
          isDirectWorkOrder: true,
          deliveryDate: parseDateSafe(formData.deliveryDate),
          startDate: parseDateSafe(formData.startDate),
          deadline: parseDateSafe(formData.deadline)
        }).unwrap();

        // Create slabs and quotation for each product
        if (validProducts.length > 0) {
          const quotationProducts = [];
          const nameCounters = new Map<string, number>();

          for (let i = 0; i < validProducts.length; i++) {
            const prod = validProducts[i];
            const baseName = prod.name.trim();
            const currentCount = nameCounters.get(baseName.toLowerCase()) || 0;

            const u = (prod.unit || 'pieces').toLowerCase().trim();
            const isPieces = u === 'pieces' || u === 'piece' || u === 'pcs' || !u;
            let isFt = false;
            let isMM = false;
            if (isPieces) {
              const dimU = (prod.dimensionUnit || 'inch').toLowerCase().trim();
              isFt = dimU === 'sq_ft' || dimU === 'feet' || dimU === 'ft';
              isMM = dimU === 'mm';
            } else {
              isFt = u === 'sq_ft' || u === 'sqft' || u === 'sq. ft' || u === 'sq ft' || u.includes('feet') || u.includes('sq') || u.includes('ft') || u.includes('rft');
              isMM = u === 'mm' || u.includes('millimeter');
            }
            const dimUnit = isFt ? 'sq_ft' : (isMM ? 'mm' : 'inch');
            const unitLabel = isFt ? 'Feet' : (isMM ? 'MM' : 'Inch');
            const l = parseFloat(prod.length) || 0;
            const w = parseFloat(prod.width) || 0;
            const sqft = isFt ? l * w : (isMM ? (l * w) / 92903.04 : (l * w) / 144);
            const calcSqFt = sqft.toFixed(2);
            const sizeFormatted = `${l}L x ${w}W ${unitLabel}${prod.thickness ? ` | ${prod.thickness}MM` : ''} (${calcSqFt} Sq.Ft)`;
            const qtyCount = isPieces ? Math.max(1, parseInt(String(prod.qty || 1), 10) || 1) : 1;

            for (let k = 1; k <= qtyCount; k++) {
              const slabNum = currentCount + k;
              const slabName = (qtyCount > 1 || currentCount > 0) ? `${baseName} ${slabNum}` : baseName;
              const createdSlab = await createSlab({
                projectId: createdProject.id,
                name: slabName,
                size: sizeFormatted,
                cost: 0,
                requiredStages: ['Production']
              }).unwrap();

              quotationProducts.push({
                id: createdSlab?.id || `prod_${Date.now()}_${i}_${k}`,
                slabId: createdSlab?.id,
                category: slabName,
                productName: slabName,
                name: slabName,
                unit: (prod.unit && prod.unit.toLowerCase() !== 'pieces') ? prod.unit : (dimUnit === 'sq_ft' ? 'Sq. Ft' : dimUnit),
                dimensionUnit: dimUnit,
                length: l,
                width: w,
                breadth: parseFloat(prod.thickness) || 0,
                thickness: parseFloat(prod.thickness) || 0,
                qty: 1,
                rate: 0,
                amount: 0,
                sqft: Number(calcSqFt)
              });
            }
            nameCounters.set(baseName.toLowerCase(), currentCount + qtyCount);
          }

          if (quotationProducts.length > 0) {
            await createQuotation({
              projectId: createdProject.id,
              products: quotationProducts,
              status: 'approved'
            }).unwrap().catch((e: any) => console.error('Quotation create error:', e));
            localStorage.setItem(`quoteProducts_${createdProject.id}`, JSON.stringify(quotationProducts));
          }
        }

        // Immediately navigate to Production step
        navigate(`/projects/${createdProject.id}?view=5`);
        return;
      }
      refetch();
      handleClose();
    } catch (err: any) {
      console.error('Failed to save work order', err);
      const msg = err?.data?.message || err?.message || 'Failed to save work order. Please try again.';
      alert(msg);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      try {
        await deleteProject(id).unwrap();
      } catch (err) {
        console.error('Failed to delete project', err);
      }
    }
  };

  // Active vs Completed tab state
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Helper to determine if an order is completed
  const isOrderCompleted = (wo: any) => {
    if (wo.status === 'completed' || wo.projectClosure?.isClosed) return true;
    const prog = calculateOrderProgress(wo);
    return (prog.overallProgressPercent ?? (prog as any).percent ?? 0) >= 100 && prog.totalProductRows > 0;
  };

  // All work orders from projects
  const workOrders = useMemo(() => {
    return (
      projects?.filter((p: any) =>
        ['shop_drawing', 'material_planning', 'production', 'work_order', 'completed'].includes(p.status)
      ) || []
    );
  }, [projects]);

  // Split into Active and Completed
  const activeWorkOrders = useMemo(() => {
    return workOrders.filter((wo: any) => !isOrderCompleted(wo));
  }, [workOrders]);

  const completedWorkOrders = useMemo(() => {
    return workOrders.filter((wo: any) => isOrderCompleted(wo));
  }, [workOrders]);

  // Current list for the active tab
  const currentTabOrders = useMemo(() => {
    return activeTab === 'active' ? activeWorkOrders : completedWorkOrders;
  }, [activeTab, activeWorkOrders, completedWorkOrders]);

  // Metric Computations (computed on Active Work Orders)
  const stats = useMemo(() => {
    const totalOrders = activeWorkOrders.length;
    let totalMainStones = 0;
    let completedMainStones = 0;
    let overdueCount = 0;
    const today = new Date();

    activeWorkOrders.forEach((wo: any) => {
      const prog = calculateOrderProgress(wo);
      totalMainStones += prog.totalProductRows;
      completedMainStones += prog.productionEquivalentCompleted;

      const targetDate = wo.deadline || wo.deliveryDate;
      const targetD = parseSafeDate(targetDate);
      if (targetD && targetD < today && wo.status !== 'completed') {
        overdueCount++;
      }
    });

    const completionRate = totalMainStones > 0 ? Math.round((completedMainStones / totalMainStones) * 100) : 0;

    return { 
      totalOrders, 
      totalMainStones, 
      completedMainStones: Number(completedMainStones.toFixed(2)), 
      overdueCount, 
      completionRate 
    };
  }, [activeWorkOrders]);

  // Metric Computations for Completed Work Orders
  const completedStats = useMemo(() => {
    const totalCompletedOrders = completedWorkOrders.length;
    let totalPieces = 0;
    let totalSqFt = 0;
    let onTimeCount = 0;
    let delayedCount = 0;

    completedWorkOrders.forEach((wo: any) => {
      const prog = calculateOrderProgress(wo);
      totalPieces += prog.totalProductRows || wo.totalPieces || wo.completedPieces || 0;

      const sizeStr = calculateProjectWorkSize(wo);
      const match = sizeStr.match(/([\d,.]+)/);
      if (match) {
        totalSqFt += parseFloat(match[1].replace(/,/g, '')) || 0;
      }

      const targetDate = wo.deadline || wo.deliveryDate;
      const actualDate = wo.completedAt || wo.projectClosure?.completedAt || wo.updatedAt;
      if (targetDate && actualDate) {
        const tD = parseSafeDate(targetDate);
        const aD = parseSafeDate(actualDate);
        if (tD && aD) {
          tD.setHours(23, 59, 59, 999);
          if (aD.getTime() > tD.getTime()) {
            delayedCount++;
          } else {
            onTimeCount++;
          }
        } else {
          onTimeCount++;
        }
      } else {
        onTimeCount++;
      }
    });

    return {
      totalCompletedOrders,
      totalPieces,
      totalSqFt: Number(totalSqFt.toFixed(2)),
      onTimeCount,
      delayedCount
    };
  }, [completedWorkOrders]);

  // Filter by Search Query
  const filteredWorkOrders = useMemo(() => {
    if (!searchQuery.trim()) return currentTabOrders;
    const q = searchQuery.toLowerCase().trim();
    return currentTabOrders.filter((p: any) => {
      return (
        p.projectId?.toLowerCase().includes(q) ||
        p.clientName?.toLowerCase().includes(q) ||
        p.name?.toLowerCase().includes(q) ||
        p.clientHandle?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    });
  }, [currentTabOrders, searchQuery]);

  // Export Completed Orders to Excel
  const handleExportExcel = () => {
    if (completedWorkOrders.length === 0) {
      alert('No completed work orders to export.');
      return;
    }

    const dataToExport = completedWorkOrders.map((p: any, idx: number) => {
      const prog = calculateOrderProgress(p);
      const targetDate = p.deadline || p.deliveryDate;
      const tD = parseSafeDate(targetDate);
      const targetFormatted = tD ? tD.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
      const sD = parseSafeDate(p.startDate);
      const startFormatted = sD ? sD.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

      return {
        'S.No': idx + 1,
        'Work Order ID': p.projectId || p.id,
        'Project Name': p.name || 'Untitled Project',
        'Client Name': p.clientName || '-',
        'Client Manager': p.clientHandle || '-',
        'Work Size': calculateProjectWorkSize(p),
        'Total Pieces / Main Stones': p.totalPieces || prog.totalProductRows || 0,
        'Completed Pieces': prog.completedPiecesCount || p.completedPieces || 0,
        'Progress': '100%',
        'Start Date': startFormatted,
        'Deadline / Delivery': targetFormatted,
        'Status': 'Completed'
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    worksheet['!cols'] = [
      { wch: 6 },
      { wch: 16 },
      { wch: 32 },
      { wch: 22 },
      { wch: 20 },
      { wch: 18 },
      { wch: 26 },
      { wch: 18 },
      { wch: 12 },
      { wch: 15 },
      { wch: 20 },
      { wch: 14 }
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Completed Orders');
    const todayStr = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `Completed_Work_Orders_${todayStr}.xlsx`);
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ pb: 6 }}>
      {/* 1. Top Header Banner */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3
        }}
      >
        <Box sx={{ minWidth: 0, flex: '1 1 240px' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.5px', fontSize: { xs: '1.45rem', sm: '1.85rem', md: '2.125rem' } }}>
              Active Work Orders
            </Typography>
            <Chip
              label={`${workOrders.length} Active`}
              size="small"
              sx={{
                bgcolor: '#FFF4E5',
                color: '#B38B36',
                fontWeight: 700,
                border: '1px solid #FFE0B2',
                borderRadius: '8px'
              }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5, fontWeight: 500 }}>
            Track machine production progress, piece completions, and delivery deadlines in real time.
          </Typography>
        </Box>

        {activeTab === 'active' && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
            sx={{
              bgcolor: '#B38B36',
              color: '#FFFFFF',
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 2.5,
              px: 2.5,
              py: 1,
              width: { xs: '100%', sm: 'auto' },
              boxShadow: '0 4px 14px rgba(179, 139, 54, 0.25)',
              '&:hover': { bgcolor: '#96722B' }
            }}
          >
            Direct Work Order
          </Button>
        )}
      </Box>

      {/* 2. Executive KPI Cards Ribbon */}
      <Grid container spacing={{ xs: 1.5, sm: 2 }} sx={{ mb: 3 }}>
        {activeTab === 'completed' ? (
          <>
            {/* Completed Box 0: Total Completed Orders */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: '#FFFFFF',
                  border: '1px solid #A7F3D0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Completed Work Orders
                  </Typography>
                  <Avatar sx={{ bgcolor: '#ECFDF5', color: '#059669', width: 34, height: 34, flexShrink: 0 }}>
                    <CheckCircleIcon sx={{ fontSize: 18 }} />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#065F46', lineHeight: 1.1, fontSize: { xs: '1.3rem', sm: '1.7rem', lg: '2rem' }, wordBreak: 'break-word' }}>
                  {completedStats.totalCompletedOrders}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block', fontWeight: 500 }}>
                  Fully executed & closed
                </Typography>
              </Card>
            </Grid>

            {/* Completed Box 1: Total Completed Pieces */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#0284C7', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Total Completed Pieces
                  </Typography>
                  <Avatar sx={{ bgcolor: '#F0F9FF', color: '#0284C7', width: 34, height: 34, flexShrink: 0 }}>
                    <PrecisionManufacturingIcon sx={{ fontSize: 18 }} />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.1, fontSize: { xs: '1.3rem', sm: '1.7rem', lg: '2rem' }, wordBreak: 'break-word' }}>
                  {completedStats.totalPieces}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block', fontWeight: 500 }}>
                  Finished pieces produced
                </Typography>
              </Card>
            </Grid>

            {/* Completed Box 2: Total Work Size */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#B38B36', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Total Work Size
                  </Typography>
                  <Avatar sx={{ bgcolor: '#FFF4E5', color: '#B38B36', width: 34, height: 34, flexShrink: 0 }}>
                    <WorkIcon sx={{ fontSize: 18 }} />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.1, fontSize: { xs: '1.15rem', sm: '1.5rem', lg: '1.85rem' }, wordBreak: 'break-word' }}>
                  {completedStats.totalSqFt > 0 ? `${completedStats.totalSqFt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Sq.Ft` : '—'}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block', fontWeight: 500 }}>
                  Total area manufactured
                </Typography>
              </Card>
            </Grid>

            {/* Completed Box 3: Delivery Performance */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: completedStats.delayedCount > 0 ? '#FEF2F2' : '#F0FDF4',
                  border: '1px solid',
                  borderColor: completedStats.delayedCount > 0 ? '#FCA5A5' : '#86EFAC',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: completedStats.delayedCount > 0 ? '#DC2626' : '#059669', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Delivery Performance
                  </Typography>
                  <Avatar sx={{ bgcolor: completedStats.delayedCount > 0 ? '#FEE2E2' : '#DCFCE7', color: completedStats.delayedCount > 0 ? '#DC2626' : '#059669', width: 34, height: 34, flexShrink: 0 }}>
                    {completedStats.delayedCount > 0 ? <WarningAmberIcon sx={{ fontSize: 18 }} /> : <CheckCircleIcon sx={{ fontSize: 18 }} />}
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: completedStats.delayedCount > 0 ? '#DC2626' : '#065F46', lineHeight: 1.1, fontSize: { xs: '1.25rem', sm: '1.65rem', lg: '2rem' }, wordBreak: 'break-word' }}>
                  {completedStats.onTimeCount} On-Time
                </Typography>
                <Typography variant="caption" sx={{ color: completedStats.delayedCount > 0 ? '#DC2626' : '#059669', mt: 0.5, display: 'block', fontWeight: 600 }}>
                  {completedStats.delayedCount > 0 ? `${completedStats.delayedCount} completed past deadline` : '100% On-Time Delivery'}
                </Typography>
              </Card>
            </Grid>
          </>
        ) : (
          <>
            {/* Total Active Orders */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: '#FFFFFF',
                  border: '1px solid #EAE0D5',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Active Work Orders
                  </Typography>
                  <Avatar sx={{ bgcolor: '#FFF4E5', color: '#B38B36', width: 34, height: 34, flexShrink: 0 }}>
                    <WorkIcon sx={{ fontSize: 18 }} />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.1, fontSize: { xs: '1.35rem', sm: '1.7rem', lg: '2rem' } }}>
                  {stats.totalOrders}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block', fontWeight: 500 }}>
                  Live production lines
                </Typography>
              </Card>
            </Grid>

            {/* Box 1: Total Main Stones */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#0284C7', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Total Main Stones
                  </Typography>
                  <Avatar sx={{ bgcolor: '#F0F9FF', color: '#0284C7', width: 34, height: 34, flexShrink: 0 }}>
                    <PrecisionManufacturingIcon sx={{ fontSize: 18 }} />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.1, fontSize: { xs: '1.35rem', sm: '1.7rem', lg: '2rem' } }}>
                  {stats.totalMainStones}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', mt: 0.5, display: 'block', fontWeight: 500 }}>
                  Main stone items scheduled
                </Typography>
              </Card>
            </Grid>

            {/* Box 2: Completed Main Stones */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Completed Main Stones
                  </Typography>
                  <Avatar sx={{ bgcolor: '#ECFDF5', color: '#059669', width: 34, height: 34, flexShrink: 0 }}>
                    <CheckCircleIcon sx={{ fontSize: 18 }} />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E293B', lineHeight: 1.1, fontSize: { xs: '1.35rem', sm: '1.7rem', lg: '2rem' } }}>
                  {stats.completedMainStones}
                </Typography>
                <Typography variant="caption" sx={{ color: '#059669', mt: 0.5, display: 'block', fontWeight: 600 }}>
                  {stats.completionRate}% Overall Completion Rate
                </Typography>
              </Card>
            </Grid>

            {/* Box 3: Attention / Overdue */}
            <Grid size={{ xs: 6, sm: 6, lg: 3 }}>
              <Card
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: stats.overdueCount > 0 ? '#FEF2F2' : '#FFFFFF',
                  border: '1px solid',
                  borderColor: stats.overdueCount > 0 ? '#FCA5A5' : '#E2E8F0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: stats.overdueCount > 0 ? '#DC2626' : '#64748B', textTransform: 'uppercase', letterSpacing: 0.5, minWidth: 0 }}>
                    Attention / Overdue
                  </Typography>
                  <Avatar sx={{ bgcolor: stats.overdueCount > 0 ? '#FEE2E2' : '#F1F5F9', color: stats.overdueCount > 0 ? '#DC2626' : '#94A3B8', width: 34, height: 34, flexShrink: 0 }}>
                    <WarningAmberIcon sx={{ fontSize: 18 }} />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: stats.overdueCount > 0 ? '#DC2626' : '#1E293B', lineHeight: 1.1, fontSize: { xs: '1.35rem', sm: '1.7rem', lg: '2rem' } }}>
                  {stats.overdueCount}
                </Typography>
                <Typography variant="caption" sx={{ color: stats.overdueCount > 0 ? '#DC2626' : '#64748B', mt: 0.5, display: 'block', fontWeight: 500 }}>
                  {stats.overdueCount > 0 ? `${stats.overdueCount} orders past deadline` : 'All orders on schedule'}
                </Typography>
              </Card>
            </Grid>
          </>
        )}
      </Grid>

      {/* 3. Navigation Tabs & Excel Export Ribbon */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(_e, val) => {
            setActiveTab(val);
            setPage(0);
          }}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            maxWidth: '100%',
            minHeight: 'auto',
            '& .MuiTabs-indicator': {
              backgroundColor: activeTab === 'active' ? '#B38B36' : '#10B981',
              height: 3,
              borderRadius: '3px 3px 0 0'
            }
          }}
        >
          <Tab
            value="active"
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Active Work Orders</span>
                <Chip
                  label={activeWorkOrders.length}
                  size="small"
                  sx={{
                    height: 22,
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    bgcolor: activeTab === 'active' ? '#FFF4E5' : '#F1F5F9',
                    color: activeTab === 'active' ? '#B38B36' : '#64748B',
                    border: '1px solid',
                    borderColor: activeTab === 'active' ? '#FFE0B2' : 'transparent'
                  }}
                />
              </Box>
            }
            sx={{
              textTransform: 'none',
              fontWeight: 800,
              fontSize: '0.96rem',
              color: '#64748B',
              '&.Mui-selected': { color: '#B38B36' }
            }}
          />
          <Tab
            value="completed"
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Completed Work Orders</span>
                <Chip
                  label={completedWorkOrders.length}
                  size="small"
                  sx={{
                    height: 22,
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    bgcolor: activeTab === 'completed' ? '#ECFDF5' : '#F1F5F9',
                    color: activeTab === 'completed' ? '#059669' : '#64748B',
                    border: '1px solid',
                    borderColor: activeTab === 'completed' ? '#A7F3D0' : 'transparent'
                  }}
                />
              </Box>
            }
            sx={{
              textTransform: 'none',
              fontWeight: 800,
              fontSize: '0.96rem',
              color: '#64748B',
              '&.Mui-selected': { color: '#059669' }
            }}
          />
        </Tabs>
      </Box>

      {/* 4. Search Bar Control */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2 },
          mb: 3,
          bgcolor: '#FFFFFF',
          borderRadius: 3.5,
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1.5
        }}
      >
        <TextField
          size="small"
          placeholder={activeTab === 'active' ? "Search active work orders by ID, project, client..." : "Search completed orders by ID, project, client..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{
            flex: { xs: '1 1 100%', sm: 1 },
            '& .MuiOutlinedInput-root': {
              borderRadius: 2.5,
              bgcolor: '#F8FAFC',
              '& fieldset': { borderColor: '#E2E8F0' },
              '&:hover fieldset': { borderColor: '#CBD5E1' }
            }
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#94A3B8', fontSize: 20 }} />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchQuery('')}>
                    <ClearIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ) : null
            }
          }}
        />
        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, width: { xs: '100%', sm: 'auto' }, textAlign: { xs: 'right', sm: 'left' } }}>
          Showing <strong>{filteredWorkOrders.length}</strong> of {currentTabOrders.length} orders
        </Typography>
      </Paper>

      {/* 4. Work Orders View (Mobile/Tablet Cards vs Desktop Table with Fixed Pagination Footer) */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid',
          overflow: 'hidden',
          bgcolor: isCompact ? 'transparent' : '#FFFFFF',
          borderColor: isCompact ? 'transparent' : '#E2E8F0',
          boxShadow: isCompact ? 'none' : '0 4px 18px rgba(0,0,0,0.03)'
        }}
      >
      {isCompact ? (
        <Stack spacing={1.5}>
          {isLoading ? (
            [1, 2, 3].map((k) => (
              <Card key={k} sx={{ p: 2, borderRadius: 3, border: '1px solid #E2E8F0' }}>
                <Skeleton variant="text" width="60%" height={26} />
                <Skeleton variant="text" width="40%" height={20} />
                <Skeleton variant="rectangular" height={12} sx={{ borderRadius: 1, mt: 1.5 }} />
              </Card>
            ))
          ) : isError ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3.5, border: '1px solid #FECACA' }}>
              <Typography variant="body1" color="error" sx={{ fontWeight: 'bold', mb: 1.5 }}>
                Failed to load work orders from server.
              </Typography>
              <Button variant="outlined" color="primary" onClick={() => refetch()} sx={{ borderRadius: 2, fontWeight: 'bold', textTransform: 'none' }}>
                Retry Loading
              </Button>
            </Paper>
          ) : filteredWorkOrders.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3.5, border: '1px dashed #CBD5E1' }}>
              <Avatar sx={{ bgcolor: '#FFF4E5', color: '#B38B36', width: 52, height: 52, mx: 'auto', mb: 1.5 }}>
                <WorkIcon sx={{ fontSize: 26 }} />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}>
                No Work Orders Found
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B' }}>
                {searchQuery ? 'Try clearing your search query.' : 'Create a Direct Work Order or convert an enquiry.'}
              </Typography>
            </Paper>
          ) : (
            filteredWorkOrders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((project: any) => {
              const stoneProg = calculateOrderProgress(project);
              const percent = activeTab === 'completed' ? 100 : stoneProg.overallProgressPercent;
              const finalEndDate = project.deadline || project.deliveryDate;
              let statusChip = { label: 'On Schedule', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
              if (finalEndDate) {
                const today = new Date();
                const delivery = parseSafeDate(finalEndDate);
                if (delivery) {
                  const diffDays = Math.ceil((delivery.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  if (diffDays < 0 && project.status !== 'completed') {
                    statusChip = { label: `Overdue by ${Math.abs(diffDays)}d`, color: '#DC2626', bg: '#FEF2F2', border: '#FCA5A5' };
                  } else if (diffDays <= 3 && project.status !== 'completed') {
                    statusChip = { label: `Due in ${diffDays}d`, color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' };
                  }
                }
              }
              const completedDate = project.completedAt || project.projectClosure?.completedAt || project.updatedAt;
              let isLateCompletion = false;
              let completionDiffDays = 0;
              if (finalEndDate && completedDate) {
                const targetD = parseSafeDate(finalEndDate);
                const actualD = parseSafeDate(completedDate);
                if (targetD && actualD) {
                  targetD.setHours(23, 59, 59, 999);
                  if (actualD.getTime() > targetD.getTime()) {
                    isLateCompletion = true;
                    completionDiffDays = Math.ceil((actualD.getTime() - targetD.getTime()) / (1000 * 60 * 60 * 24));
                  }
                }
              }

              return (
                <Card
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  sx={{
                    p: 1.75,
                    borderRadius: 3,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                    cursor: 'pointer'
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, flex: 1 }}>
                      <Avatar sx={{ bgcolor: '#FFF4E5', color: '#B38B36', fontWeight: 700, fontSize: '0.85rem', width: 38, height: 38, border: '1.5px solid #FFE0B2', flexShrink: 0 }}>
                        {project.name ? project.name.charAt(0).toUpperCase() : 'W'}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                          <Chip label={project.projectId || 'WO'} size="small" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 800, bgcolor: '#FFF4E5', color: '#B38B36', borderRadius: 1 }} />
                          <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B', wordBreak: 'break-word' }}>
                            {project.name}
                          </Typography>
                        </Box>
                        {(project.clientName || project.clientHandle) && (
                          <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, display: 'block', mt: 0.25 }}>
                            Client: {project.clientName || project.clientHandle}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    <Chip
                      label={calculateProjectWorkSize(project)}
                      size="small"
                      sx={{ bgcolor: '#F0F9FF', color: '#0369A1', border: '1px solid #BAE6FD', fontWeight: 800, fontSize: '0.72rem', flexShrink: 0 }}
                    />
                  </Box>

                  <Box sx={{ mb: 1.25 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: '#1E293B' }}>
                        {activeTab === 'completed' ? `${stoneProg.totalProductRows}.00 / ${stoneProg.totalProductRows}` : stoneProg.productionProgressDisplay}
                      </Typography>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: percent === 100 ? '#059669' : '#B38B36' }}>
                        {percent}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={percent}
                      sx={{ height: 7, borderRadius: 3, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: percent === 100 ? '#10B981' : '#C89F5A', borderRadius: 3 } }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.25 }}>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                      Start: {project.startDate && parseSafeDate(project.startDate) ? parseSafeDate(project.startDate)!.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'} • End: {finalEndDate && parseSafeDate(finalEndDate) ? parseSafeDate(finalEndDate)!.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'No deadline'}
                    </Typography>
                    {activeTab === 'completed' ? (
                      completedDate && parseSafeDate(completedDate) ? (
                        <Chip
                          label={isLateCompletion ? `Completed (+${completionDiffDays}d)` : 'Completed'}
                          size="small"
                          sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, bgcolor: isLateCompletion ? '#FEF2F2' : '#ECFDF5', color: isLateCompletion ? '#DC2626' : '#059669', border: `1px solid ${isLateCompletion ? '#FCA5A5' : '#A7F3D0'}` }}
                        />
                      ) : null
                    ) : (
                      finalEndDate && (
                        <Chip label={statusChip.label} size="small" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, bgcolor: statusChip.bg, color: statusChip.color, border: `1px solid ${statusChip.border}` }} />
                      )
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, borderTop: '1px solid #F1F5F9', gap: 0.75 }} onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ChatBubbleOutlineRoundedIcon sx={{ fontSize: 15 }} />}
                      onClick={(e) => handleOpenChat(e, project)}
                      sx={{ color: '#C89F5A', borderColor: '#FDE68A', bgcolor: '#FFFDF9', fontWeight: 700, minHeight: 34 }}
                    >
                      Chat
                    </Button>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Button
                        size="small"
                        variant="contained"
                        endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
                        onClick={() => navigate(`/projects/${project.id}`)}
                        sx={{ bgcolor: '#FFF4E5', color: '#B38B36', fontWeight: 800, boxShadow: 'none', border: '1px solid #FFE0B2', minHeight: 34, '&:hover': { bgcolor: '#FFE0B2', boxShadow: 'none' } }}
                      >
                        Open
                      </Button>
                      <IconButton size="small" aria-label="Edit Work Order" onClick={(e) => { e.stopPropagation(); handleOpen(project); }} sx={{ color: '#64748B', border: '1px solid #E2E8F0', minWidth: 34, minHeight: 34 }}>
                        <EditIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                      <IconButton size="small" aria-label="Delete Work Order" onClick={(e) => handleDelete(e, project.id)} sx={{ color: '#EF4444', border: '1px solid #FECACA', minWidth: 34, minHeight: 34 }}>
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Box>
                  </Box>
                </Card>
              );
            })
          )}
        </Stack>
      ) : (
      <TableContainer
        elevation={0}
        sx={{
          overflowX: 'auto'
        }}
      >
        <Table sx={{ minWidth: 850 }}>
          <TableHead sx={{ bgcolor: '#F8FAFC' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '0.82rem', py: 1.8 }}>WORK ORDER ID / TITLE</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '0.82rem', py: 1.8 }}>CODE</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '0.82rem', py: 1.8 }}>WORK SIZE</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '0.82rem', py: 1.8 }}>START DATE</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '0.82rem', py: 1.8, minWidth: 160 }}>PRODUCTION PROGRESS</TableCell>
              <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '0.82rem', py: 1.8 }}>DEADLINE</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, color: '#475569', fontSize: '0.82rem', py: 1.8 }}>ACTIONS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              [1, 2, 3, 4].map((k) => (
                <TableRow key={k}>
                  <TableCell><Skeleton variant="text" width="80%" height={28} /></TableCell>
                  <TableCell><Skeleton variant="text" width="60%" height={24} /></TableCell>
                  <TableCell><Skeleton variant="text" width="60%" height={24} /></TableCell>
                  <TableCell><Skeleton variant="text" width="50%" height={24} /></TableCell>
                  <TableCell><Skeleton variant="rectangular" height={16} sx={{ borderRadius: 1 }} /></TableCell>
                  <TableCell><Skeleton variant="text" width="40%" height={24} /></TableCell>
                  <TableCell align="right"><Skeleton variant="circular" width={28} height={28} sx={{ ml: 'auto' }} /></TableCell>
                </TableRow>
              ))
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <Typography variant="body1" color="error" sx={{ fontWeight: 'bold', mb: 1.5 }}>
                    Failed to load work orders from server.
                  </Typography>
                  <Button variant="outlined" color="primary" onClick={() => refetch()} sx={{ borderRadius: 2, fontWeight: 'bold', textTransform: 'none' }}>
                    Retry Loading
                  </Button>
                </TableCell>
              </TableRow>
            ) : filteredWorkOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                  <Avatar sx={{ bgcolor: '#FFF4E5', color: '#B38B36', width: 54, height: 54, mx: 'auto', mb: 1.5 }}>
                    <WorkIcon sx={{ fontSize: 28 }} />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}>
                    No Work Orders Found
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>
                    {searchQuery ? 'Try clearing your search query.' : 'Create a Direct Work Order or convert an enquiry.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredWorkOrders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((project: any) => {
                const stoneProg = calculateOrderProgress(project);
                const percent = activeTab === 'completed' ? 100 : stoneProg.overallProgressPercent;

                const finalEndDate = project.deadline || project.deliveryDate;
                let statusChip = { label: 'On Schedule', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };

                if (finalEndDate) {
                  const today = new Date();
                  const delivery = parseSafeDate(finalEndDate);
                  if (delivery) {
                    const diffDays = Math.ceil((delivery.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

                    if (diffDays < 0 && project.status !== 'completed') {
                      statusChip = { label: `Overdue by ${Math.abs(diffDays)}d`, color: '#DC2626', bg: '#FEF2F2', border: '#FCA5A5' };
                    } else if (diffDays <= 3 && project.status !== 'completed') {
                      statusChip = { label: `Due in ${diffDays}d`, color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' };
                    }
                  }
                }

                // Completion comparison for completed work orders
                const completedDate = project.completedAt || project.projectClosure?.completedAt || project.updatedAt;
                let isLateCompletion = false;
                let completionDiffDays = 0;
                if (finalEndDate && completedDate) {
                  const targetD = parseSafeDate(finalEndDate);
                  const actualD = parseSafeDate(completedDate);
                  if (targetD && actualD) {
                    targetD.setHours(23, 59, 59, 999);
                    if (actualD.getTime() > targetD.getTime()) {
                      isLateCompletion = true;
                      completionDiffDays = Math.ceil((actualD.getTime() - targetD.getTime()) / (1000 * 60 * 60 * 24));
                    }
                  }
                }

                return (
                  <TableRow
                    key={project.id}
                    hover
                    sx={{
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                      '&:hover': { bgcolor: '#FBFBFC' }
                    }}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    {/* ID & Title */}
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            bgcolor: '#FFF4E5',
                            color: '#B38B36',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            width: 38,
                            height: 38,
                            border: '1.5px solid #FFE0B2'
                          }}
                        >
                          {project.name ? project.name.charAt(0).toUpperCase() : 'W'}
                        </Avatar>
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <Chip
                              label={project.projectId || 'WO'}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                bgcolor: '#FFF4E5',
                                color: '#B38B36',
                                borderRadius: 1
                              }}
                            />
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                              {project.name}
                            </Typography>
                          </Box>
                          {(project.clientName || project.description) && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.3, flexWrap: 'wrap' }}>
                              {project.clientName && (
                                <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600, fontSize: '0.75rem' }}>
                                  Client: {project.clientName}
                                </Typography>
                              )}
                              {project.description && (
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: '#94A3B8',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 1,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    maxWidth: 220
                                  }}
                                >
                                  {project.clientName ? `• ${project.description}` : project.description}
                                </Typography>
                              )}
                            </Box>
                          )}
                        </Box>
                      </Box>
                    </TableCell>

                    {/* Work Order Code & Client / Manager */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#B38B36' }}>
                        {project.projectId || 'WO'}
                      </Typography>
                      {(project.clientName || project.clientHandle) && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                          <PersonIcon sx={{ fontSize: 13, color: '#94A3B8' }} />
                          <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                            {project.clientName || project.clientHandle}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>

                    {/* Work Size (Total Sq.Ft) */}
                    <TableCell sx={{ py: 2, whiteSpace: 'nowrap' }}>
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', bgcolor: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 1.5, px: 1.25, py: 0.4 }}>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#0369A1', fontSize: '0.84rem' }}>
                          {calculateProjectWorkSize(project)}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Start Date */}
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CalendarMonthIcon sx={{ fontSize: 14, color: '#94A3B8' }} />
                        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                          {project.startDate && parseSafeDate(project.startDate)
                            ? parseSafeDate(project.startDate)!.toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })
                            : '—'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Production Progress Bar */}
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ width: '100%', maxWidth: 180 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#1E293B' }}>
                            {activeTab === 'completed'
                              ? `${stoneProg.totalProductRows}.00 / ${stoneProg.totalProductRows}`
                              : stoneProg.productionProgressDisplay}
                          </Typography>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: percent === 100 ? '#059669' : '#B38B36' }}>
                            {percent}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={percent}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: '#E2E8F0',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: percent === 100 ? '#10B981' : '#C89F5A',
                              borderRadius: 3
                            }
                          }}
                        />
                      </Box>
                    </TableCell>

                    {/* Deadline */}
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#334155' }}>
                          {finalEndDate && parseSafeDate(finalEndDate)
                            ? parseSafeDate(finalEndDate)!.toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })
                            : 'No deadline'}
                        </Typography>
                        {activeTab === 'completed' ? (
                          completedDate && parseSafeDate(completedDate) ? (
                            <Chip
                              label={
                                isLateCompletion
                                  ? `Completed: ${parseSafeDate(completedDate)!.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} (+${completionDiffDays}d)`
                                  : `Completed: ${parseSafeDate(completedDate)!.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
                              }
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                bgcolor: isLateCompletion ? '#FEF2F2' : '#ECFDF5',
                                color: isLateCompletion ? '#DC2626' : '#059669',
                                border: `1px solid ${isLateCompletion ? '#FCA5A5' : '#A7F3D0'}`
                              }}
                            />
                          ) : null
                        ) : (
                          finalEndDate && (
                            <Chip
                              label={statusChip.label}
                              size="small"
                              sx={{
                                height: 19,
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                bgcolor: statusChip.bg,
                                color: statusChip.color,
                                border: `1px solid ${statusChip.border}`
                              }}
                            />
                          )
                        )}
                      </Box>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right" sx={{ py: 2 }} onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.75 }}>
                        {/* Chat Icon Button */}
                        <Tooltip title="Work Order Chat & Staff Updates">
                          <IconButton
                            size="small"
                            onClick={(e) => handleOpenChat(e, project)}
                            sx={{
                              color: '#C89F5A',
                              p: 0.6,
                              bgcolor: '#FFFDF9',
                              border: '1px solid #FDE68A',
                              '&:hover': { bgcolor: '#FFF4E5', borderColor: '#C89F5A' }
                            }}
                          >
                            <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Open Work Order Details">
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/projects/${project.id}`)}
                            sx={{ bgcolor: '#FFF4E5', color: '#B38B36', '&:hover': { bgcolor: '#FFE0B2' } }}
                          >
                            <ArrowForwardIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Work Order">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpen(project);
                            }}
                            sx={{ color: '#64748B', '&:hover': { bgcolor: '#F1F5F9' } }}
                          >
                            <EditIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Work Order">
                          <IconButton
                            size="small"
                            onClick={(e) => handleDelete(e, project.id)}
                            sx={{ color: '#94A3B8', '&:hover': { bgcolor: '#FEF2F2', color: '#EF4444' } }}
                          >
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, px: { xs: 1, sm: 2 }, py: 1.25, mt: isCompact ? 1.5 : 0, bgcolor: '#FFFFFF', borderRadius: isCompact ? 3 : 0, border: isCompact ? '1px solid #E2E8F0' : 'none', borderTop: '1px solid #E2E8F0' }}>
        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
          Total Work Orders: <strong>{filteredWorkOrders.length}</strong>
        </Typography>
        <TablePagination
          component="div"
          count={filteredWorkOrders.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage={isMobile ? 'Rows:' : 'Rows per page:'}
          sx={{ borderBottom: 'none', ml: { xs: 'auto', sm: 0 }, '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', pl: { xs: 0.5, sm: 2 }, pr: { xs: 0.5, sm: 1 } } }}
        />
      </Box>
      </Paper>

      {/* 5. Add / Edit Direct Work Order Dialog */}
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        fullScreen={isMobile}
        maxWidth="md"
        slotProps={{
          paper: {
            sx: {
              borderRadius: { xs: 0, sm: 4 },
              boxShadow: '0 20px 40px rgba(0,0,0,0.12)'
            }
          }
        }}
      >
        <DialogTitle sx={{ p: { xs: 1.75, sm: 2.5 }, pb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B' }}>
              {editingProjectId ? 'Edit Work Order Details' : 'Create Direct Work Order'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              Setup project items, slab sizes, and production schedule directly.
            </Typography>
          </Box>
          <IconButton aria-label="Close" onClick={handleClose} size="small" sx={{ color: '#94A3B8', minWidth: 40, minHeight: 40, flexShrink: 0 }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ p: { xs: 1.75, sm: 3 } }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Section 1: Project Information */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#B38B36', mb: 1.5, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}>
                1. Basic Work Order Information
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Project Name *"
                    fullWidth
                    size="small"
                    placeholder="e.g. Royal Heritage Marble Facade"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Client Name *"
                    fullWidth
                    size="small"
                    placeholder="e.g. Anand Mahindra"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Client Manager / Handle"
                    fullWidth
                    size="small"
                    placeholder="e.g. Rajesh Sharma"
                    value={formData.clientHandle}
                    onChange={(e) => setFormData({ ...formData, clientHandle: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Target Deadline / Delivery Date"
                    type="date"
                    fullWidth
                    size="small"
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={formData.deadline || formData.deliveryDate}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value, deliveryDate: e.target.value })}
                  />
                </Grid>
                {editingProjectId && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Status / Stage</InputLabel>
                      <Select
                        label="Status / Stage"
                        value={formData.status || 'production'}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <MenuItem value="production">Production</MenuItem>
                        <MenuItem value="material_planning">Material Planning</MenuItem>
                        <MenuItem value="shop_drawing">Shop Drawing</MenuItem>
                        <MenuItem value="work_order">Work Order</MenuItem>
                        <MenuItem value="completed">Completed</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                )}
              </Grid>
            </Box>

            {/* Section 2: Products & Slabs */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#B38B36', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.75rem' }}>
                  2. Product Slabs & Dimensions
                </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      const lastProd = formData.products?.[formData.products.length - 1] || formData.products?.[0];
                      setFormData({
                        ...formData,
                        products: [
                          ...(formData.products || []),
                          {
                            name: '',
                            length: '',
                            width: '',
                            thickness: lastProd?.thickness || '',
                            unit: lastProd?.unit || 'pieces',
                            dimensionUnit: lastProd?.dimensionUnit || 'inch'
                          }
                        ]
                      });
                    }}
                    sx={{
                      bgcolor: '#FFFDF5',
                      color: '#B38B36',
                      fontWeight: 700,
                      borderRadius: 2,
                      border: '1px solid #FFE0B2',
                      width: { xs: '100%', sm: 'auto' },
                      textTransform: 'none',
                      '&:hover': { bgcolor: '#FFF4E5' }
                    }}
                  >
                    + Add Product Slab
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {formData.products?.map((prod: any, index: number) => {
                    const u = (prod.unit || '').toLowerCase().trim();
                    const isPieces = u === 'pieces' || u === 'piece' || u === 'pcs' || !u;
                    let isFt = false;
                    let isMM = false;
                    if (isPieces) {
                      const dimU = (prod.dimensionUnit || 'inch').toLowerCase().trim();
                      isFt = dimU === 'sq_ft' || dimU === 'feet' || dimU === 'ft';
                      isMM = dimU === 'mm';
                    } else {
                      isFt = u === 'sq_ft' || u === 'sqft' || u === 'sq. ft' || u === 'sq ft' || u.includes('feet') || u.includes('sq') || u.includes('ft') || u.includes('rft');
                      isMM = u === 'mm' || u.includes('millimeter');
                    }
                    const l = parseFloat(prod.length) || 0;
                    const w = parseFloat(prod.width) || 0;
                    const area = isFt ? l * w : (isMM ? (l * w) / 92903.04 : (l * w) / 144);

                    return (
                      <Paper
                        key={index}
                        elevation={0}
                        sx={{
                          p: { xs: 1.5, sm: 2 },
                          bgcolor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: 3
                        }}
                      >
                        {formData.products.length > 1 && (
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
                            <Chip label={`Slab #${index + 1}`} size="small" sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: '#E2E8F0', color: '#334155', height: 22 }} />
                            <IconButton
                              size="small"
                              aria-label={`Remove Slab ${index + 1}`}
                              onClick={() => {
                                const newProds = [...formData.products];
                                newProds.splice(index, 1);
                                setFormData({ ...formData, products: newProds });
                              }}
                              sx={{
                                bgcolor: '#FEF2F2',
                                color: '#EF4444',
                                width: 32,
                                height: 32,
                                '&:hover': { bgcolor: '#FEE2E2' }
                              }}
                            >
                              <CloseIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Box>
                        )}

                        <Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
                          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <TextField
                              label="Product / Material Name"
                              fullWidth
                              size="small"
                              placeholder="e.g. Italian White Marble"
                              value={prod.name}
                              onChange={(e) => {
                                const newProds = [...formData.products];
                                newProds[index].name = e.target.value;
                                setFormData({ ...formData, products: newProds });
                              }}
                            />
                          </Grid>
                          <Grid size={{ xs: 6, sm: 6, md: isPieces ? 2 : 3 }}>
                            <FormControl fullWidth size="small">
                              <InputLabel>Unit</InputLabel>
                              <Select
                                label="Unit"
                                value={(() => {
                                  const s = String(prod.unit || '').toLowerCase().trim();
                                  if (!s || s === 'pieces' || s === 'piece' || s === 'pcs') return 'pieces';
                                  if (s === 'mm' || s.includes('millimeter')) return 'MM';
                                  if (s.includes('sq') || s.includes('ft') || s.includes('feet')) return 'Sq. Ft';
                                  if (s.includes('inch') || s === 'in' || s === '"') return 'inch';
                                  return 'pieces';
                                })()}
                                onChange={(e) => {
                                  const newProds = [...formData.products];
                                  newProds[index].unit = e.target.value;
                                  setFormData({ ...formData, products: newProds });
                                }}
                              >
                                <MenuItem value="inch">inch</MenuItem>
                                <MenuItem value="MM">MM</MenuItem>
                                <MenuItem value="Sq. Ft">Sq. Ft</MenuItem>
                                <MenuItem value="pieces">pieces</MenuItem>
                              </Select>
                            </FormControl>
                          </Grid>
                          {isPieces && (
                            <>
                              <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
                                <TextField
                                  label="No. of Pieces"
                                  size="small"
                                  fullWidth
                                  type="number"
                                  slotProps={{ htmlInput: { min: 1 } }}
                                  value={prod.qty ?? 1}
                                  onChange={(e) => {
                                    const newProds = [...formData.products];
                                    newProds[index].qty = e.target.value;
                                    setFormData({ ...formData, products: newProds });
                                  }}
                                />
                              </Grid>
                              <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Dimension In</InputLabel>
                                  <Select
                                    label="Dimension In"
                                    value={prod.dimensionUnit || 'inch'}
                                    onChange={(e) => {
                                      const newUnit = e.target.value;
                                      const newProds = [...formData.products];
                                      const oldFirstUnit = newProds[0]?.dimensionUnit || 'inch';
                                      newProds[index].dimensionUnit = newUnit;
                                      if (index === 0) {
                                        for (let i = 1; i < newProds.length; i++) {
                                          if (!newProds[i].dimensionUnit || newProds[i].dimensionUnit === oldFirstUnit) {
                                            newProds[i].dimensionUnit = newUnit;
                                          }
                                        }
                                      }
                                      setFormData({ ...formData, products: newProds });
                                    }}
                                  >
                                    <MenuItem value="inch">Inches</MenuItem>
                                    <MenuItem value="mm">MM</MenuItem>
                                    <MenuItem value="sq_ft">Sq. Feet</MenuItem>
                                  </Select>
                                </FormControl>
                              </Grid>
                            </>
                          )}
                          <Grid size={{ xs: 6, sm: 4, md: isPieces ? 1.5 : 2 }}>
                            <TextField
                              label="Length (L)"
                              size="small"
                              fullWidth
                              type="number"
                              value={prod.length}
                              onChange={(e) => {
                                const newProds = [...formData.products];
                                newProds[index].length = e.target.value;
                                setFormData({ ...formData, products: newProds });
                              }}
                            />
                          </Grid>
                          <Grid size={{ xs: 6, sm: 4, md: isPieces ? 1.5 : 2 }}>
                            <TextField
                              label="Width (W)"
                              size="small"
                              fullWidth
                              type="number"
                              value={prod.width}
                              onChange={(e) => {
                                const newProds = [...formData.products];
                                newProds[index].width = e.target.value;
                                setFormData({ ...formData, products: newProds });
                              }}
                            />
                          </Grid>
                          <Grid size={{ xs: 6, sm: 4, md: isPieces ? 1.5 : 2 }}>
                            <TextField
                              label="Thickness (MM)"
                              size="small"
                              fullWidth
                              type="number"
                              value={prod.thickness}
                              onChange={(e) => {
                                const newProds = [...formData.products];
                                newProds[index].thickness = e.target.value;
                                setFormData({ ...formData, products: newProds });
                              }}
                            />
                          </Grid>
                        </Grid>

                        {l > 0 && w > 0 && (
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                            <Chip
                              size="small"
                              label={
                                isPieces && (Number(prod.qty) || 1) > 1
                                  ? `Calculated Area: ${(area * (Number(prod.qty) || 1)).toFixed(2)} Sq.Ft (${Number(prod.qty) || 1} Pcs × ${area.toFixed(2)} Sq.Ft)`
                                  : `Calculated Area: ${area.toFixed(2)} Sq.Ft`
                              }
                              sx={{
                                bgcolor: '#FFF4E5',
                                border: '1px solid #FFE0B2',
                                color: '#B38B36',
                                fontWeight: 700,
                                fontSize: '0.72rem',
                                maxWidth: '100%',
                                height: 'auto',
                                '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 }
                              }}
                            />
                          </Box>
                        )}
                      </Paper>
                    );
                  })}
                </Box>
              </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: '#F8FAFC', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 1 }}>
          <Button onClick={handleClose} sx={{ color: '#64748B', fontWeight: 600, textTransform: 'none', width: { xs: '100%', sm: 'auto' } }}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{
              bgcolor: '#C89F5A',
              color: '#FFF',
              fontWeight: 700,
              px: 3,
              width: { xs: '100%', sm: 'auto' },
              borderRadius: 2.5,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(200, 159, 90, 0.3)',
              '&:hover': { bgcolor: '#B38B36' }
            }}
          >
            {editingProjectId ? 'Save Changes' : 'Start Work Order'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Work Order Chat Drawer */}
      <ProductChatDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        slab={chatSlab}
        projectId={chatProjectId}
        projectName={chatProjectName}
      />
    </Box>
  );
};

export default Projects;
