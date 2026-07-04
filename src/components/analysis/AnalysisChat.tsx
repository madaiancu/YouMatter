import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Upload, Image as ImageIcon, Loader2, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { conversationsAPI } from '@/services/api';
import { Progress } from '@/components/ui/progress';

interface AnalysisResult {
  type: string;
  severity: 'scăzută' | 'medie' | 'ridicată';
  confidence: number;
  recommendations: string[];
}

export function AnalysisChat() {
  const [message, setMessage] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!message.trim() && !screenshot) {
      setError('Te rog scrie un mesaj sau adaugă un screenshot');
      return;
    }

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {

      let screenshotBase64: string | undefined;
      if (screenshot) {
        screenshotBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve(base64String);
          };
          reader.onerror = reject;
          reader.readAsDataURL(screenshot);
        });
      }

      const analysisResponse = await conversationsAPI.analyze(
        message.trim() || undefined,
        screenshotBase64
      );

      const severityMap: Record<string, 'scăzută' | 'medie' | 'ridicată'> = {
        'LOW': 'scăzută',
        'MEDIUM': 'medie',
        'HIGH': 'ridicată',
        'CRITICAL': 'ridicată',
      };

      const typeMap: Record<string, string> = {
        VERBAL: 'Verbal',
        AMENINTARE: 'Amenințare',
        DISCRIMINARE: 'Discriminare',
        SEXUAL: 'Sexual',
        CYBER: 'Cyberbullying',
        DOXXING: 'Doxxing',
        SANTAJ: 'Șantaj',
        EXCLUDERE: 'Excludere socială',
        MIXT: 'Mixt',
        NONE: 'Niciunul',
        FIZIC: 'Amenințare',
        SOCIAL: 'Excludere socială',
        CYBERBULLYING: 'Cyberbullying',
      };

      const mappedResult: AnalysisResult = {
        type: typeMap[analysisResponse.bullyingType] || analysisResponse.bullyingType,
        severity: severityMap[analysisResponse.severity] || 'scăzută',
        confidence: Math.round((analysisResponse.confidenceScore || 0) * 100),
        recommendations: analysisResponse.recommendations || [],
      };

      setResult(mappedResult);
    } catch (error: any) {
      console.error('Analysis error:', error);
      setError(error.message || 'Nu am putut analiza mesajul. Te rugăm să încerci din nou.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleContinueToChat = () => {

    navigate('/chat', { state: { analyzedMessage: message, analysisResult: result } });
  };

  const handleRemoveScreenshot = () => {
    setScreenshot(null);
    setScreenshotPreview(null);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'scăzută':
        return 'bg-success/20 text-success border-success/30';
      case 'medie':
        return 'bg-warning/20 text-warning border-warning/30';
      case 'ridicată':
        return 'bg-destructive/20 text-destructive border-destructive/30';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="border border-border/50 shadow-card bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl flex items-center gap-2 text-foreground">
            <AlertCircle className="h-5 w-5 text-primary/80" />
            Analizează situația ta
          </CardTitle>
          <p className="text-muted-foreground text-sm mt-1.5">
            Scrie despre situația ta sau adaugă un screenshot. Vom analiza tipul de bullying,
            severitatea și îți vom oferi recomandări.
          </p>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
              {!result && (
                <div className="space-y-4">
                  <div>
                    <Textarea
                      placeholder="Descrie situația sau pastează mesajul aici..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-h-[100px] resize-none border-border/50 focus:border-primary/50"
                      disabled={isAnalyzing}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                      <Upload className="h-4 w-4" />
                      Adaugă screenshot (opțional)
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotChange}
                        className="hidden"
                        id="screenshot-upload"
                        disabled={isAnalyzing}
                      />
                      <label htmlFor="screenshot-upload">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="cursor-pointer border-border/50 hover:border-primary/50"
                          disabled={isAnalyzing}
                          asChild
                        >
                          <span>
                            <ImageIcon className="h-4 w-4 mr-2" />
                            Selectează imagine
                          </span>
                        </Button>
                      </label>
                      {screenshotPreview && (
                        <div className="relative">
                          <img
                            src={screenshotPreview}
                            alt="Screenshot preview"
                            className="h-20 w-20 object-cover rounded-lg border"
                          />
                          <button
                            onClick={handleRemoveScreenshot}
                            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                            disabled={isAnalyzing}
                          >
                            ×
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center gap-2"
                    >
                      <AlertCircle className="h-4 w-4" />
                      {error}
                    </motion.div>
                  )}

                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || (!message.trim() && !screenshot)}
                    className="w-full gradient-bg shadow-soft hover:shadow-elevated transition-shadow"
                    size="lg"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Analizează
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Analizează situația
                      </>
                    )}
                  </Button>
                </div>
              )}

              <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-3 pt-4 border-t border-border/30"
                  >
                    <div className="flex items-center gap-2 text-base font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      Analiză completă
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                        <div className="text-xs text-muted-foreground mb-1">Tip bullying</div>
                        <div className="font-medium text-sm">{result.type}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                        <div className="text-xs text-muted-foreground mb-1">Severitate</div>
                        <Badge className={`${getSeverityColor(result.severity)} text-xs`}>
                          {result.severity}
                        </Badge>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                      <div className="text-xs text-muted-foreground mb-1.5">Scor încredere</div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted/50 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${result.confidence}%` }}
                            className="h-full gradient-bg"
                          />
                        </div>
                        <span className="text-xs font-medium">
                          {result.confidence}%
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                      <div className="text-xs font-semibold mb-1.5">Recomandări</div>
                      <ul className="space-y-1.5">
                        {result.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start gap-2 text-xs">
                            <span className="text-primary/70 mt-0.5">⬢</span>
                            <span className="text-muted-foreground">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Button
                      onClick={handleContinueToChat}
                      className="w-full gradient-bg shadow-soft hover:shadow-elevated transition-shadow"
                      size="default"
                    >
                      Continuă la chat empatic
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>

                    <Button
                      onClick={() => {
                        setResult(null);
                        setMessage('');
                        setScreenshot(null);
                        setScreenshotPreview(null);
                      }}
                      variant="outline"
                      className="w-full border-border/50"
                      size="default"
                    >
                      Analizează alt mesaj
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}
