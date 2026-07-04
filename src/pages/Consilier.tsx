import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, AlertCircle, Clock, CheckCircle2, Eye,
  Smile, AlertTriangle, Heart,
  Bell, FileText, Phone, BookOpen, Calendar, Download, ChevronRight, X,
  Shield, UserCheck, MessageSquare, BarChart3, PieChart, Briefcase,
  ExternalLink, Mail, Printer, CheckCircle, XCircle, ArrowUp, Keyboard,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import { CalendarView, KeyboardShortcuts, AdvancedFilters, FollowUpSection, type Filters } from '@/components/consilier';
import { casesAPI, followUpsAPI, moodAPI, notificationsAPI } from '@/services/api';
import { normalizeClassStats, type ClassLevelStats } from '@/utils/classStats';

interface Case {
  id: string;
  caseDbId?: string;
  conversationId?: string;
  bullyingTypeRaw?: string;
  severityRaw?: string;
  clasa: string;
  tip: string;
  severitate: 'Scăzută' | 'Medie' | 'Ridicată';
  status: 'Nou' | 'În progres' | 'Rezolvat' | 'Escaladat';
  data: Date;
  categorieProblema: string;
  actiuneRecomandata: string;
  timeline: { date: Date; action: string }[];
}

type ClassStats = ClassLevelStats;

interface CounselorNotification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface CounselorStatisticsResponse {
  statistics: {
    total: number;
    byType: Record<string, number>;
    bySeverity: Record<string, number>;
  };
  recentCases: Array<{
    id: string;
    educationLevel?: string | null;
    bullyingType: string | null;
    severity: string | null;
    confidenceScore: number | null;
    createdAt: string;
  }>;
}

interface FollowUpStatisticsResponse {
  byStatus: Record<string, number>;
  responseStats: {
    totalResponded: number;
    talkedToAdult: number;
  };
}

interface MoodStatisticsResponse {
  byMood: Array<{
    mood: string;
    count: number;
    avgScore: string;
  }>;
  dailyTrend: Array<{
    date: string;
    avgScore: string;
    uniqueStudents: number;
  }>;
  studentsWithLowMood: number;
}

interface CounselorCaseApiItem {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  bullyingType: string;
  severity: string;
  status: string;
  conversation?: {
    id: string;
    bullyingType?: string | null;
    severity?: string | null;
    confidenceScore?: number | null;
    createdAt?: string;
  } | null;
}

const emergencyContacts = [
  { name: 'Telefonul Copilului', phone: '116 111', available: '24/7' },
  { name: 'Telefonul Sufletului', phone: '0800 801 200', available: '24/7, gratuit' },
  { name: 'Urgențe', phone: '112', available: '24/7' },
  { name: 'Poliția - Violență Școlară', phone: '0800 800 200', available: 'L-V, 8-20' },
];

const interventionSteps = [
  { step: 1, title: 'Ascultare Activă', description: 'Oferă un spațiu sigur pentru elev să povestească' },
  { step: 2, title: 'Documentare', description: 'Notează detaliile: cine, ce, când, unde, martori' },
  { step: 3, title: 'Evaluare Risc', description: 'Determină severitatea și urgența situației' },
  { step: 4, title: 'Plan de Acțiune', description: 'Stabilește pașii concreți și responsabilitățile' },
  { step: 5, title: 'Comunicare', description: 'Informează părinții și profesorii implicați' },
  { step: 6, title: 'Monitorizare', description: 'Urmărește evoluția și ajustează planul' },
];

function ConsilierPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [cases, setCases] = useState<Case[]>([]);
  const [notifications, setNotifications] = useState<CounselorNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showDashboardSettings, setShowDashboardSettings] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [statsData, setStatsData] = useState<CounselorStatisticsResponse['statistics']>({
    total: 0,
    byType: {},
    bySeverity: {},
  });
  const [followUpStats, setFollowUpStats] = useState<FollowUpStatisticsResponse>({
    byStatus: {},
    responseStats: {
      totalResponded: 0,
      talkedToAdult: 0,
    },
  });
  const [moodStats, setMoodStats] = useState<MoodStatisticsResponse>({
    byMood: [],
    dailyTrend: [],
    studentsWithLowMood: 0,
  });
  const [classStats, setClassStats] = useState<ClassStats[]>([]);

  const [reportTemplate, setReportTemplate] = useState(`Stimate/Stimată Părinte,

Vă contactăm în legătură cu situația [ELEV].

Descriere situație:
[DESCRIERE]

Acțiuni întreprinse:
• [ACȚIUNE 1]
• [ACȚIUNE 2]

Recomandări:
[RECOMANDĂRI]

Cu respect,
[NUME CONSILIER]
Consilier Școlar`);

  const [dashboardSections, setDashboardSections] = useState({
    stats: true,
    recentCases: true,
    moodOverview: true,
    alerts: true,
  });

  const [filters, setFilters] = useState<Filters>({
    searchTerm: '',
    status: 'all',
    severitate: 'all',
    tip: 'all',
    dateFrom: undefined,
    dateTo: undefined,
  });

  const mapApiBullyingTypeToUi = (apiType?: string | null): Case['tip'] => {
    if (!apiType) return 'Nedetectat';
    switch (apiType) {
      case 'VERBAL':
        return 'Verbal';
      case 'AMENINTARE':
        return 'Amenințare';
      case 'DISCRIMINARE':
        return 'Discriminare';
      case 'SEXUAL':
        return 'Sexual';
      case 'CYBER':
        return 'Cyber';
      case 'DOXXING':
        return 'Doxxing';
      case 'SANTAJ':
        return 'Șantaj';
      case 'EXCLUDERE':
        return 'Excludere socială';
      case 'MIXT':
        return 'Mixt';
      case 'NONE':
        return 'Nedetectat';
      case 'FIZIC':
        return 'Amenințare';
      case 'SOCIAL':
        return 'Excludere socială';
      case 'CYBERBULLYING':
        return 'Cyber';
      default:
        return apiType;
    }
  };

  const mapApiSeverityToUi = (apiSeverity?: string | null): Case['severitate'] => {
    if (!apiSeverity) return 'Scăzută';
    switch (apiSeverity) {
      case 'HIGH':
      case 'CRITICAL':
        return 'Ridicată';
      case 'MEDIUM':
        return 'Medie';
      default:
        return 'Scăzută';
    }
  };

  const mapApiStatusToUi = (apiStatus?: string | null): Case['status'] => {
    switch (apiStatus) {
      case 'IN_PROGRES':
        return 'În progres';
      case 'REZOLVAT':
        return 'Rezolvat';
      case 'ESCALADAT':
        return 'Escaladat';
      default:
        return 'Nou';
    }
  };

  const mapUiStatusToApi = (uiStatus: Case['status']) => {
    switch (uiStatus) {
      case 'În progres':
        return 'IN_PROGRES';
      case 'Rezolvat':
        return 'REZOLVAT';
      case 'Escaladat':
        return 'ESCALADAT';
      default:
        return 'NOU';
    }
  };

  const mapUiSeverityToApi = (uiSeverity: Case['severitate']) => {
    switch (uiSeverity) {
      case 'Ridicată':
        return 'HIGH';
      case 'Medie':
        return 'MEDIUM';
      default:
        return 'LOW';
    }
  };

  useEffect(() => {
    const loadCounselorData = async () => {
      setIsLoadingData(true);
      try {
        const [casesRes, counselorCasesRes, followRes, moodRes, classRes, notificationsRes] = await Promise.allSettled([
          casesAPI.getStatistics(),
          casesAPI.getAll(),
          followUpsAPI.getStatistics(),
          moodAPI.getStatistics(),
          casesAPI.getClassStats(),
          notificationsAPI.getAll(),
        ]);

        if (casesRes.status === 'fulfilled') {
          const response = casesRes.value as CounselorStatisticsResponse;
          setStatsData(response.statistics);

          const persistedCases = counselorCasesRes.status === 'fulfilled'
            ? (counselorCasesRes.value as CounselorCaseApiItem[])
            : [];
          const persistedByConversation = new Map<string, CounselorCaseApiItem>();
          persistedCases.forEach((entry) => {
            if (entry.conversation?.id) {
              persistedByConversation.set(entry.conversation.id, entry);
            }
          });

          const mappedCases: Case[] = response.recentCases.map((item) => ({
            id: persistedByConversation.get(item.id)?.caseNumber || `CONV-${item.id.slice(0, 8).toUpperCase()}`,
            caseDbId: persistedByConversation.get(item.id)?.id,
            conversationId: item.id,
            bullyingTypeRaw: item.bullyingType || undefined,
            severityRaw: item.severity || undefined,
            clasa: item.educationLevel || 'Necunoscut',
            tip: mapApiBullyingTypeToUi(item.bullyingType),
            severitate: mapApiSeverityToUi(item.severity),
            status: mapApiStatusToUi(persistedByConversation.get(item.id)?.status),
            data: new Date(item.createdAt),
            categorieProblema: item.bullyingType ? `Tip detectat: ${item.bullyingType}` : 'Tip nedetectat',
            actiuneRecomandata: `Scor încredere AI: ${Math.round((item.confidenceScore || 0) * 100)}%`,
            timeline: [
              { date: new Date(item.createdAt), action: 'Conversație elev analizată automat' },
            ],
          }));

          setCases(mappedCases);
        } else {
          setCases([]);
        }

        if (followRes.status === 'fulfilled') {
          setFollowUpStats(followRes.value as FollowUpStatisticsResponse);
        }
        if (moodRes.status === 'fulfilled') {
          setMoodStats(moodRes.value as MoodStatisticsResponse);
        }
        if (classRes.status === 'fulfilled') {
          setClassStats(normalizeClassStats((classRes.value || []) as Parameters<typeof normalizeClassStats>[0]));
        }
        if (notificationsRes.status === 'fulfilled') {
          setNotifications(
            (notificationsRes.value || []).map((item: {
              id: string;
              title: string;
              message: string;
              isRead?: boolean;
              createdAt?: string;
            }) => ({
              id: item.id,
              title: item.title,
              message: item.message,
              timestamp: item.createdAt ? new Date(item.createdAt) : new Date(),
              read: Boolean(item.isRead),
            }))
          );
        }

        if (
          casesRes.status === 'rejected' ||
          counselorCasesRes.status === 'rejected' ||
          followRes.status === 'rejected' ||
          moodRes.status === 'rejected' ||
          classRes.status === 'rejected' ||
          notificationsRes.status === 'rejected'
        ) {
          toast.warning('Unele statistici nu au putut fi încărcate complet.');
        }
      } catch (error: any) {
        toast.error(error?.message || 'Nu am putut încărca datele reale pentru dashboard.');
        setCases([]);
      } finally {
        setIsLoadingData(false);
      }
    };

    loadCounselorData();
  }, []);

  const unreadNotifications = notifications.filter(n => !n.read).length;
  const newCases = cases.filter(c => c.status === 'Nou').length;
  const inProgressCases = cases.filter(c => c.status === 'În progres').length;
  const resolvedCases = cases.filter(c => c.status === 'Rezolvat').length;
  const monitoredConversations = statsData.total;
  const highRiskCount = (statsData.bySeverity.HIGH || 0) + (statsData.bySeverity.CRITICAL || 0);
  const followUpPending = followUpStats.byStatus.PENDING || 0;
  const followUpResponded = followUpStats.byStatus.RESPONDED || 0;
  const followUpCompleted = followUpStats.byStatus.COMPLETED || 0;

  const moodTrendData = [...moodStats.dailyTrend]
    .reverse()
    .map(item => ({
      date: new Date(item.date).toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit' }),
      avgScore: parseFloat(item.avgScore),
      uniqueStudents: item.uniqueStudents,
    }));
  const moodCheckinsTotal = moodStats.byMood.reduce((acc, item) => acc + item.count, 0);
  const moodAverageRecent = moodTrendData.length > 0
    ? moodTrendData.reduce((acc, item) => acc + item.avgScore, 0) / moodTrendData.length
    : 0;
  const moodOverviewChartData = moodTrendData.length > 0
    ? moodTrendData
    : [{ date: '-', avgScore: 0, uniqueStudents: 0 }];

  const bullyingTypeChartData = Object.entries(statsData.byType).map(([type, value]) => ({
    type,
    count: value,
  }));

  const filteredCases = cases
    .filter(c => {
      if (filters.searchTerm && !c.clasa.toLowerCase().includes(filters.searchTerm.toLowerCase()) && !c.id.toLowerCase().includes(filters.searchTerm.toLowerCase())) return false;
      if (filters.status !== 'all' && c.status !== filters.status) return false;
      if (filters.severitate !== 'all' && c.severitate !== filters.severitate) return false;
      if (filters.tip !== 'all' && c.tip !== filters.tip) return false;
      if (filters.dateFrom && c.data < filters.dateFrom) return false;
      if (filters.dateTo && c.data > filters.dateTo) return false;
      return true;
    })
    .sort((a, b) => b.data.getTime() - a.data.getTime());

  const persistCaseStatus = async (caseId: string, nextStatus: Case['status'], actionText: string) => {
    const targetCase = cases.find((c) => c.id === caseId);
    if (!targetCase) return;

    try {
      let caseDbId = targetCase.caseDbId;

      if (!caseDbId) {
        if (!targetCase.conversationId) {
          throw new Error('Lipsește conversationId pentru persistența cazului');
        }
        const created = await casesAPI.create({
          title: `Caz detectat ${targetCase.id}`,
          description: targetCase.categorieProblema,
          bullyingType: targetCase.bullyingTypeRaw || 'MIXT',
          severity: targetCase.severityRaw || mapUiSeverityToApi(targetCase.severitate),
          conversationId: targetCase.conversationId,
        });
        caseDbId = created.id;
      }

      await casesAPI.update(caseDbId, { status: mapUiStatusToApi(nextStatus) });

      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? {
                ...c,
                caseDbId,
                status: nextStatus,
                timeline: [...c.timeline, { date: new Date(), action: actionText }],
              }
            : c
        )
      );
      toast.success(`Cazul a fost actualizat: ${nextStatus}.`);
    } catch (error: any) {
      toast.error(error?.message || 'Nu am putut salva statusul cazului în baza de date.');
    }
  };

  const handleTakeCase = async (caseId: string) => {
    await persistCaseStatus(caseId, 'În progres', 'Caz preluat pentru monitorizare');
  };

  const handleResolveCase = async (caseId: string) => {
    await persistCaseStatus(caseId, 'Rezolvat', 'Caz marcat ca rezolvat');
  };

  const handleEscalateCase = async (caseId: string) => {
    await persistCaseStatus(caseId, 'Escaladat', 'Caz escaladat la conducere');
  };

  const markNotificationRead = async (id: string) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error: any) {
      toast.error(error?.message || 'Nu am putut marca notificarea ca citită.');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error: any) {
      toast.error(error?.message || 'Nu am putut marca notificările ca citite.');
    }
  };

  const handleNotificationClick = async (notif: CounselorNotification) => {
    if (!notif.read) {
      await markNotificationRead(notif.id);
    }
    setShowNotifications(false);
    setActiveTab('cases');
  };

  const exportReport = () => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString('ro-RO');

    doc.setFontSize(20);
    doc.text('Raport Consilier - YouMatter', 20, 20);
    doc.setFontSize(12);
    doc.text(`Data: ${today}`, 20, 30);
    doc.text(`Consilier: ${user?.name || 'N/A'}`, 20, 37);
    doc.text(`Scoala: ${user?.school?.name || 'N/A'}`, 20, 44);

    doc.setFontSize(16);
    doc.text('Statistici Cazuri', 20, 58);
    doc.setFontSize(12);
    doc.text(`Cazuri noi: ${newCases}`, 25, 68);
    doc.text(`In progres: ${inProgressCases}`, 25, 76);
    doc.text(`Rezolvate: ${resolvedCases}`, 25, 84);
    doc.text(`Total cazuri: ${cases.length}`, 25, 92);

    doc.setFontSize(16);
    doc.text('Lista Cazuri Active', 20, 108);
    doc.setFontSize(10);

    let yPos = 118;
    const activeCases = cases.filter(c => c.status !== 'Rezolvat');
    activeCases.forEach((c, index) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`${index + 1}. ${c.id} - ${c.clasa} - ${c.tip}`, 25, yPos);
      doc.text(`   Tip: ${c.tip} | Severitate: ${c.severitate} | Status: ${c.status}`, 25, yPos + 6);
      doc.text(`   Problema: ${c.categorieProblema}`, 25, yPos + 12);
      yPos += 22;
    });

    doc.addPage();
    doc.setFontSize(16);
    doc.text('Statistici pe Clase', 20, 20);
    doc.setFontSize(10);
    yPos = 35;
    classStats.forEach((cls) => {
      doc.text(
        `${cls.educationLevel}: ${cls.totalStudents} elevi | Cazuri: ${cls.totalCases} | Risc ridicat: ${cls.highRisk}`,
        25,
        yPos
      );
      yPos += 8;
    });

    doc.save(`raport-consilier-${today.replace(/\./g, '-')}.pdf`);
    toast.success('Raportul PDF a fost descărcat!');
  };

  const exportCasePDF = (caseData: Case) => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString('ro-RO');

    doc.setFontSize(20);
    doc.text(`Raport Caz ${caseData.id}`, 20, 20);
    doc.setFontSize(10);
    doc.text(`Generat: ${today}`, 20, 28);

    doc.setFontSize(14);
    doc.text('Informatii Caz', 20, 45);
    doc.setFontSize(11);
    doc.text(`Nivel: ${caseData.clasa}`, 25, 55);
    doc.text(`Tip bullying: ${caseData.tip}`, 25, 63);
    doc.text(`Severitate: ${caseData.severitate}`, 25, 71);
    doc.text(`Status: ${caseData.status}`, 25, 79);
    doc.text(`Data raportare: ${caseData.data.toLocaleDateString('ro-RO')}`, 25, 87);

    doc.setFontSize(14);
    doc.text('Categorie Problema', 20, 105);
    doc.setFontSize(11);
    const problemLines = doc.splitTextToSize(caseData.categorieProblema, 160);
    doc.text(problemLines, 25, 115);

    doc.setFontSize(14);
    doc.text('Actiune Recomandata', 20, 140);
    doc.setFontSize(11);
    const actionLines = doc.splitTextToSize(caseData.actiuneRecomandata, 160);
    doc.text(actionLines, 25, 150);

    doc.setFontSize(14);
    doc.text('Istoric Actiuni', 20, 180);
    doc.setFontSize(10);
    let yPos = 190;
    caseData.timeline.forEach((t) => {
      doc.text(`• ${t.date.toLocaleDateString('ro-RO')} - ${t.action}`, 25, yPos);
      yPos += 8;
    });

    doc.save(`caz-${caseData.id}-${today.replace(/\./g, '-')}.pdf`);
    toast.success(`Raportul pentru ${caseData.id} a fost descărcat!`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Raport Părinți - YouMatter</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
              h1 { color: #333; border-bottom: 2px solid #6366f1; padding-bottom: 10px; }
              pre { white-space: pre-wrap; font-family: inherit; }
            </style>
          </head>
          <body>
            <h1>📄 Raport pentru Părinți</h1>
            <pre>${reportTemplate}</pre>
            <p style="margin-top: 30px; color: #666; font-size: 12px;">
              Generat de YouMatter - ${new Date().toLocaleDateString('ro-RO')}
            </p>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
    toast.success('Raportul a fost trimis la imprimantă!');
  };

  const handleSendEmail = () => {
    toast.info('Funcția de email necesită configurare backend. Puteți copia textul și trimite manual.', {
      duration: 5000,
      action: {
        label: 'Copiază',
        onClick: () => {
          navigator.clipboard.writeText(reportTemplate);
          toast.success('Textul a fost copiat în clipboard!');
        },
      },
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Scăzută': return 'bg-green-500/10 text-green-600 dark:text-green-400';
      case 'Medie': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      case 'Ridicată': return 'bg-red-500/10 text-red-600 dark:text-red-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Nou': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
      case 'În progres': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      case 'Rezolvat': return 'bg-green-500/10 text-green-600 dark:text-green-400';
      case 'Escaladat': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-6">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-3xl font-bold">
              Bună, {user?.name?.split(' ')[0]}!
            </h1>
            <p className="text-muted-foreground text-sm">
              {user?.school?.name || 'Fără școală asociată'} • {user?.function || 'Consilier'}
            </p>
          </motion.div>

          <div className="flex items-center gap-3">
            
            <div className="relative">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative"
              >
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </Button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-12 w-80 bg-card border rounded-xl shadow-xl z-50"
                  >
                    <div className="p-4 border-b flex items-center justify-between">
                      <h3 className="font-semibold">Notificări</h3>
                      <div className="flex items-center gap-1">
                        {unreadNotifications > 0 && (
                          <Button variant="ghost" size="sm" onClick={markAllNotificationsRead}>
                            Marchează citite
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => setShowNotifications(false)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-sm text-muted-foreground">
                          Nu ai notificări noi.
                        </div>
                      ) : notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          className={`p-3 border-b cursor-pointer hover:bg-muted/50 transition-colors ${!notif.read ? 'bg-primary/5' : ''}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="p-1.5 rounded-lg bg-red-500/10">
                              <Briefcase className="h-4 w-4 text-red-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{notif.title}</p>
                              <p className="text-xs text-muted-foreground truncate">{notif.message}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {notif.timestamp.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                            {!notif.read && <div className="w-2 h-2 rounded-full bg-primary" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setShowShortcuts(true)} title="Scurtături tastatură">
                <Keyboard className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handlePrint} title="Printează">
                <Printer className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setShowDashboardSettings(true)} title="Personalizare">
                <Settings className="h-4 w-4" />
              </Button>
              <Button onClick={exportReport}>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </div>

        
        <KeyboardShortcuts
          open={showShortcuts}
          onOpenChange={setShowShortcuts}
          onNavigate={setActiveTab}
          onExport={exportReport}
          onPrint={handlePrint}
        />

        
        <Dialog open={showDashboardSettings} onOpenChange={setShowDashboardSettings}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Personalizare Dashboard
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Alege ce secțiuni să fie vizibile pe dashboard:</p>
              {Object.entries({
                stats: 'Carduri statistici',
                recentCases: 'Cazuri recente',
                moodOverview: 'Grafic mood',
                alerts: 'Alerte',
              }).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm">{label}</span>
                  <Switch
                    checked={dashboardSections[key as keyof typeof dashboardSections]}
                    onCheckedChange={(checked) =>
                      setDashboardSections(prev => ({ ...prev, [key]: checked }))
                    }
                  />
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        >
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{newCases}</p>
                  <p className="text-sm text-muted-foreground">Cazuri noi</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/10">
                  <AlertCircle className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{inProgressCases}</p>
                  <p className="text-sm text-muted-foreground">În progres</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10">
                  <Clock className="h-6 w-6 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{resolvedCases}</p>
                  <p className="text-sm text-muted-foreground">Rezolvate</p>
                </div>
                <div className="p-3 rounded-xl bg-green-500/10">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{monitoredConversations}</p>
                  <p className="text-sm text-muted-foreground">Conversații monitorizate</p>
                </div>
                <div className="p-3 rounded-xl bg-purple-500/10">
                  <Users className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 border-blue-500/30">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-blue-500/20 shrink-0">
                  <Shield className="h-5 w-5 text-blue-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    Principii Etice pentru Intervenție
                  </h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                      <span><strong>Raportările NU sunt pentru identificarea elevilor.</strong></span>
                    </p>
                    <p className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                      <span>Este interzisă forțarea elevilor să recunoască sau să vorbească public.</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                      <span>Intervențiile trebuie să fie generale și preventive.</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-pink-500 shrink-0" />
                      <span>Scopul este să ajutăm tinerii să se deschidă și să aibă încredere, nu să-i forțăm.</span>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 print:hidden">
          <TabsList className="grid grid-cols-7 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview" className="gap-2">
              <BarChart3 className="h-4 w-4 hidden sm:block" />
              Prezentare
            </TabsTrigger>
            <TabsTrigger value="cases" className="gap-2">
              <Briefcase className="h-4 w-4 hidden sm:block" />
              Cazuri
              {newCases > 0 && <Badge variant="destructive" className="ml-1 h-5 px-1.5">{newCases}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="followup" className="gap-2">
              <MessageSquare className="h-4 w-4 hidden sm:block" />
              Follow-up
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-2">
              <PieChart className="h-4 w-4 hidden sm:block" />
              Statistici
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-2">
              <Calendar className="h-4 w-4 hidden sm:block" />
              Calendar
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-2">
              <Users className="h-4 w-4 hidden sm:block" />
              Clase
            </TabsTrigger>
            <TabsTrigger value="tools" className="gap-2">
              <BookOpen className="h-4 w-4 hidden sm:block" />
              Instrumente
            </TabsTrigger>
          </TabsList>

          
          <TabsContent value="followup">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Follow-up pe școala ta</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-muted/40 border">
                    <p className="text-sm text-muted-foreground">PENDING</p>
                    <p className="text-2xl font-bold">{followUpPending}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/40 border">
                    <p className="text-sm text-muted-foreground">RESPONDED</p>
                    <p className="text-2xl font-bold">{followUpResponded}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/40 border">
                    <p className="text-sm text-muted-foreground">COMPLETED</p>
                    <p className="text-2xl font-bold">{followUpCompleted}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/40 border">
                    <p className="text-sm text-muted-foreground">Au vorbit cu adult</p>
                    <p className="text-2xl font-bold">
                      {followUpStats.responseStats.talkedToAdult}/{followUpStats.responseStats.totalResponded}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <FollowUpSection />
            </div>
          </TabsContent>

          
          <TabsContent value="calendar">
            <CalendarView />
          </TabsContent>

          
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-primary" />
                      Cazuri Recente
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('cases')}>
                      Vezi toate <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {isLoadingData ? (
                    <div className="text-sm text-muted-foreground py-2">Se încarcă datele reale...</div>
                  ) : cases.slice(0, 3).map((c) => (
                    <div key={c.id} className="p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono text-muted-foreground">{c.id}</span>
                          <Badge className={getSeverityColor(c.severitate)}>{c.severitate}</Badge>
                        </div>
                        <Badge className={getStatusColor(c.status)}>{c.status}</Badge>
                      </div>
                      <p className="font-medium">{c.clasa} - {c.tip}</p>
                      <p className="text-sm text-muted-foreground truncate">{c.actiuneRecomandata}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smile className="h-5 w-5 text-primary" />
                    Mood Elevi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={moodOverviewChartData}>
                        <defs>
                          <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                        <YAxis domain={[1, 10]} hide />
                        <Tooltip />
                        <Area type="monotone" dataKey="avgScore" stroke="hsl(var(--primary))" fill="url(#moodGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t">
                    <div className="text-center">
                      <p className="text-xl font-bold text-primary">{moodAverageRecent.toFixed(1)}</p>
                      <p className="text-xs text-muted-foreground">Media săpt.</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold">{moodCheckinsTotal}</p>
                      <p className="text-xs text-muted-foreground">Check-in-uri</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            
            {highRiskCount > 0 && (
              <Card className="border-amber-500/50 bg-amber-500/5">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-amber-600 dark:text-amber-400">
                        {highRiskCount} conversații cu risc ridicat/critic în școala ta
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Sunt recomandate intervenții preventive și follow-up pentru cazurile active.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          
          <TabsContent value="cases" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <CardTitle>Toate Cazurile</CardTitle>
                  </div>
                  <AdvancedFilters filters={filters} onFiltersChange={setFilters} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nivel</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Tip</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Severitate</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Data</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Acțiuni</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCases.map((c) => (
                        <tr key={c.id} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4 font-mono text-sm">{c.id}</td>
                          <td className="py-3 px-4">
                            <p className="font-medium">{c.clasa}</p>
                          </td>
                          <td className="py-3 px-4">{c.tip}</td>
                          <td className="py-3 px-4">
                            <Badge className={getSeverityColor(c.severitate)}>{c.severitate}</Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(c.status)}>{c.status}</Badge>
                          </td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            {c.data.toLocaleDateString('ro-RO')}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-1">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2">
                                      <span className="font-mono">{c.id}</span>
                                      <Badge className={getSeverityColor(c.severitate)}>{c.severitate}</Badge>
                                      <Badge className={getStatusColor(c.status)}>{c.status}</Badge>
                                    </DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-6">
                                    <div>
                                      <h4 className="font-semibold mb-2">Informații Caz (Anonimizate)</h4>
                                      <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div><span className="text-muted-foreground">Nivel:</span> {c.clasa}</div>
                                        <div><span className="text-muted-foreground">Tip:</span> {c.tip}</div>
                                        <div><span className="text-muted-foreground">Data:</span> {c.data.toLocaleDateString('ro-RO')}</div>
                                        <div><span className="text-muted-foreground">Severitate:</span> {c.severitate}</div>
                                      </div>
                                      <div className="mt-3 p-3 bg-muted rounded-lg">
                                        <p className="text-sm font-medium mb-1">Categorie problemă:</p>
                                        <p className="text-sm text-muted-foreground">{c.categorieProblema}</p>
                                      </div>
                                      <div className="mt-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                                        <p className="text-sm font-medium mb-1 text-primary">Acțiune recomandată:</p>
                                        <p className="text-sm">{c.actiuneRecomandata}</p>
                                      </div>
                                    </div>

                                    <div>
                                      <h4 className="font-semibold mb-2">Istoric acțiuni</h4>
                                      <div className="space-y-3">
                                        {c.timeline.map((t, i) => (
                                          <div key={i} className="flex gap-3 text-sm">
                                            <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                                            <div>
                                              <p className="font-medium">{t.action}</p>
                                              <p className="text-muted-foreground">{t.date.toLocaleDateString('ro-RO')}</p>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-4 border-t">
                                      <Button variant="outline" onClick={() => exportCasePDF(c)}>
                                        <Download className="h-4 w-4 mr-2" />
                                        Export PDF
                                      </Button>
                                      {c.status === 'Nou' && (
                                        <Button onClick={() => handleTakeCase(c.id)} className="flex-1">
                                          <UserCheck className="h-4 w-4 mr-2" />
                                          Preia Cazul
                                        </Button>
                                      )}
                                      {c.status === 'În progres' && (
                                        <>
                                          <Button onClick={() => handleResolveCase(c.id)} variant="outline" className="flex-1">
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Rezolvat
                                          </Button>
                                          <Button onClick={() => handleEscalateCase(c.id)} variant="destructive" className="flex-1">
                                            <ArrowUp className="h-4 w-4 mr-2" />
                                            Escaladează
                                          </Button>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          
          <TabsContent value="students" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Statistici pe Clase (Anonimizate)
                  </CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="h-4 w-4" />
                    Datele sunt anonimizate pentru protecția elevilor
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nivel</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Total Elevi</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Risc Ridicat</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Risc Mediu</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Risc Scăzut</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Total Cazuri</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Acțiuni</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classStats.map((cls) => (
                        <tr key={cls.educationLevel} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4 font-medium">{cls.educationLevel}</td>
                          <td className="py-3 px-4">{cls.totalStudents}</td>
                          <td className="py-3 px-4">
                            {cls.highRisk > 0 ? (
                              <Badge className="bg-red-500/10 text-red-600 dark:text-red-400">
                                {cls.highRisk} {cls.highRisk === 1 ? 'caz' : 'cazuri'}
                              </Badge>
                            ) : (
                              <span className="text-green-600 dark:text-green-400">0</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {cls.mediumRisk > 0 ? (
                              <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                {cls.mediumRisk} {cls.mediumRisk === 1 ? 'caz' : 'cazuri'}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">0</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <Badge className="bg-green-500/10 text-green-600 dark:text-green-400">
                              {cls.lowRisk}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline">{cls.totalCases}</Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setActiveTab('calendar');
                                toast.success(`Programează o intervenție pentru ${cls.educationLevel} din tab-ul Calendar.`);
                              }}
                            >
                              <MessageSquare className="h-4 w-4 mr-1" />
                              Discuție la clasă
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {classStats.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-muted-foreground">
                            Nu există cazuri de bullying pe nivel.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                
                <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-primary mb-1">Confidențialitate și Anonimitate</h4>
                      <p className="text-sm text-muted-foreground">
                        Pentru protecția elevilor, datele sunt agregate la nivel de clasă (gimnaziu / liceu). Consilierul poate vedea
                        tendințele și poate programa intervenții preventive (discuții la clasă), dar nu are acces
                        la identitatea elevilor individuali sau la detaliile specifice ale cazurilor.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          
          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Conversații detectate</p>
                  <p className="text-2xl font-bold">{statsData.total}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Elevi cu mood scăzut (7 zile)</p>
                  <p className="text-2xl font-bold">{moodStats.studentsWithLowMood}</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-primary" />
                    Tipuri de bullying
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={bullyingTypeChartData}>
                        <XAxis dataKey="type" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smile className="h-5 w-5 text-primary" />
                    Trend mood (ultimele 14 zile)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={moodTrendData}>
                        <defs>
                          <linearGradient id="moodGradStatsReal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" axisLine={false} tickLine={false} />
                        <YAxis domain={[1, 10]} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="avgScore" stroke="hsl(var(--primary))" fill="url(#moodGradStatsReal)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          
          <TabsContent value="tools" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Ghid Intervenție
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {interventionSteps.map((step) => (
                    <div key={step.step} className="flex gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-bold text-primary">{step.step}</span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{step.title}</p>
                        <p className="text-xs text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" />
                    Contacte Urgență
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {emergencyContacts.map((contact, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium text-sm">{contact.name}</p>
                        <p className="text-xs text-muted-foreground">{contact.available}</p>
                      </div>
                      <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>
                        <Button variant="outline" size="sm">
                          <Phone className="h-4 w-4 mr-1" />
                          {contact.phone}
                        </Button>
                      </a>
                    </div>
                  ))}
                </CardContent>
              </Card>

              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Template Raport Părinți
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    className="min-h-[200px] text-sm"
                    value={reportTemplate}
                    onChange={(e) => setReportTemplate(e.target.value)}
                  />
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" className="flex-1" onClick={handlePrintReport}>
                      <Printer className="h-4 w-4 mr-2" />
                      Printează
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={handleSendEmail}>
                      <Mail className="h-4 w-4 mr-2" />
                      Trimite Email
                    </Button>
                  </div>
                </CardContent>
              </Card>

              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Resurse Profesionale
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    {
                      title: 'Ghid Anti-Bullying UNICEF',
                      description: 'Ghid complet pentru profesori: identificare, intervenție și prevenție.',
                      url: 'https://www.unicef.org/romania/ro/bullying'
                    },
                    {
                      title: 'Salvați Copiii - Violența în Școli',
                      description: 'Programe și resurse pentru prevenirea violenței școlare.',
                      url: 'https://www.salvaticopiii.ro/'
                    },
                    {
                      title: 'Ministerul Educației - Ghiduri',
                      description: 'Proceduri oficiale și metodologii pentru situații de bullying.',
                      url: 'https://www.edu.ro/'
                    },
                    {
                      title: 'Telefonul Copilului - Resurse',
                      description: 'Materiale educaționale și suport pentru profesioniști.',
                      url: 'https://www.telefonulcopilului.ro/'
                    },
                  ].map((resource, i) => (
                    <a
                      key={i}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium group-hover:text-primary transition-colors">{resource.title}</span>
                        <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {resource.description}
                      </p>
                    </a>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

export default function Consilier() {
  return (
    <ProtectedRoute allowedRoles={['CONSILIER']}>
      <ConsilierPage />
    </ProtectedRoute>
  );
}
