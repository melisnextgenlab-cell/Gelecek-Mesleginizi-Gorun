/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, ChangeEvent } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  User, 
  Briefcase, 
  Sparkles, 
  Download, 
  RefreshCw,
  Camera,
  ChevronDown,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

// Initialize Gemini AI
// Note: GEMINI_API_KEY is injected by the environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const PROFESSIONS = [
  { id: 'astronaut', label: 'Astronot', workplace: 'Uzay İstasyonu', clothing: 'Astronot kıyafeti' },
  { id: 'data-scientist', label: 'Veri Bilimci', workplace: 'Modern Veri Laboratuvarı', clothing: 'Akıllı gözlük ve modern ofis kıyafeti' },
  { id: 'ai-ethics', label: 'Yapay Zeka Etiği Uzmanı', workplace: 'Yüksek Teknoloji Konferans Salonu', clothing: 'Şık ve profesyonel iş kıyafeti' },
  { id: 'doctor', label: 'Doktor', workplace: 'Geleceğin Hastanesi', clothing: 'Modern beyaz önlük ve stetoskop' },
  { id: 'teacher', label: 'Öğretmen', workplace: 'Holografik Sınıf', clothing: 'Modern ve samimi öğretmen kıyafeti' },
  { id: 'engineer', label: 'Mühendis', workplace: 'Robotik Fabrikası', clothing: 'Teknik yelek ve koruyucu ekipman' },
  { id: 'artist', label: 'Sanatçı', workplace: 'Dijital Tasarım Stüdyosu', clothing: 'Yaratıcı ve bohem sanatçı kıyafeti' },
  { id: 'cyber-security', label: 'Siber Güvenlik Uzmanı', workplace: 'Siber Operasyon Merkezi', clothing: 'Kapüşonlu şık sweatshirt ve kulaklık' },
  { id: 'roboticist', label: 'Robotik Mühendisi', workplace: 'İleri Teknoloji Atölyesi', clothing: 'Mühendislik tulumu ve teknik araçlar' },
  { id: 'marketing', label: 'Dijital Pazarlama Stratejisti', workplace: 'Yaratıcı Ajans Ofisi', clothing: 'Modern ve trend iş kıyafeti' },
];

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [selectedProfession, setSelectedProfession] = useState(PROFESSIONS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Dosya boyutu 5MB'dan küçük olmalıdır.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generatePortrait = async () => {
    if (!image) {
      setError("Lütfen önce bir fotoğraf yükleyin.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setResultImage(null);

    try {
      // Remove the data:image/xxx;base64, prefix
      const base64Data = image.split(',')[1];
      
      const prompt = `Transform the person in this photo into a ${selectedProfession.label}. 
      CRITICAL: Keep their face, identity, and features EXACTLY the same as in the original photo. 
      Dress them in professional ${selectedProfession.clothing}. 
      Set the background to a realistic ${selectedProfession.workplace}. 
      The final result should be a high-quality, photorealistic, inspiring professional portrait. 
      Ensure the lighting matches the workplace environment.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: "image/jpeg", // Assuming JPEG for simplicity, reader handles others
              },
            },
            { text: prompt },
          ],
        },
      });

      let generatedBase64 = null;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          generatedBase64 = part.inlineData.data;
          break;
        }
      }

      if (generatedBase64) {
        setResultImage(`data:image/png;base64,${generatedBase64}`);
      } else {
        throw new Error("Görüntü oluşturulamadı. Lütfen tekrar deneyin.");
      }
    } catch (err) {
      console.error("Generation error:", err);
      setError("Bir hata oluştu. Lütfen tekrar deneyin. (Not: Gemini API anahtarınızın görüntü oluşturma yetkisi olduğundan emin olun.)");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (resultImage) {
      const link = document.createElement('a');
      link.href = resultImage;
      link.download = `gelecek-kariyerim-${selectedProfession.id}.png`;
      link.click();
    }
  };

  const reset = () => {
    setImage(null);
    setResultImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] font-sans selection:bg-orange-100">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-50 rounded-full blur-[120px] opacity-60" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-[120px] opacity-60" />
      </div>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Header */}
        <header className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-xs font-semibold tracking-wider uppercase mb-4">
              <Sparkles className="w-3 h-3" />
              Yapay Zeka Destekli Kariyer Vizyonu
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-[#1a1a1a] to-[#4a4a4a]">
              Gelecekteki <br /> Mesleğini Gör
            </h1>
            <p className="text-lg text-[#666] max-w-xl mx-auto leading-relaxed">
              Bir fotoğraf yükleyin, hayalinizdeki mesleği seçin ve yapay zekanın sizi gelecekteki başarılı halinizle buluşturmasına izin verin.
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Controls */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8"
          >
            {/* Step 1: Upload */}
            <section className="bg-white p-8 rounded-3xl shadow-sm border border-[#eee]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#1a1a1a] text-white flex items-center justify-center text-sm font-bold">1</div>
                <h2 className="text-xl font-semibold">Fotoğrafınızı Yükleyin</h2>
              </div>

              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative group cursor-pointer border-2 border-dashed rounded-2xl transition-all duration-300 flex flex-col items-center justify-center p-8 min-h-[240px] ${
                  image ? 'border-green-200 bg-green-50/30' : 'border-[#eee] hover:border-orange-200 hover:bg-orange-50/30'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                
                {image ? (
                  <div className="relative w-full aspect-square max-w-[180px] rounded-xl overflow-hidden shadow-md">
                    <img src={image} alt="Yüklenen" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <RefreshCw className="text-white w-8 h-8" />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Upload className="w-8 h-8 text-orange-500" />
                    </div>
                    <p className="text-sm font-medium text-[#1a1a1a]">Fotoğraf Seçmek İçin Tıklayın</p>
                    <p className="text-xs text-[#999] mt-2">PNG, JPG (Maks. 5MB)</p>
                  </>
                )}
                
                {image && (
                  <div className="mt-4 flex items-center gap-2 text-green-600 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Fotoğraf Hazır
                  </div>
                )}
              </div>
            </section>

            {/* Step 2: Profession Selection */}
            <section className="bg-white p-8 rounded-3xl shadow-sm border border-[#eee]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#1a1a1a] text-white flex items-center justify-center text-sm font-bold">2</div>
                <h2 className="text-xl font-semibold">Mesleğinizi Seçin</h2>
              </div>

              <div className="relative">
                <select 
                  value={selectedProfession.id}
                  onChange={(e) => {
                    const prof = PROFESSIONS.find(p => p.id === e.target.value);
                    if (prof) setSelectedProfession(prof);
                  }}
                  className="w-full appearance-none bg-[#f9f9f9] border border-[#eee] rounded-xl px-5 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-300 transition-all text-[#1a1a1a] font-medium cursor-pointer"
                >
                  {PROFESSIONS.map(prof => (
                    <option key={prof.id} value={prof.id}>{prof.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999] pointer-events-none" />
              </div>
              
              <div className="mt-4 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                <p className="text-xs text-blue-700 leading-relaxed">
                  <span className="font-bold">Görünüm:</span> {selectedProfession.clothing} <br />
                  <span className="font-bold">Ortam:</span> {selectedProfession.workplace}
                </p>
              </div>
            </section>

            {/* Action Button */}
            <button
              onClick={generatePortrait}
              disabled={!image || isGenerating}
              className={`w-full py-5 rounded-2xl font-bold text-lg shadow-lg transition-all duration-300 flex items-center justify-center gap-3 ${
                !image || isGenerating 
                  ? 'bg-[#eee] text-[#999] cursor-not-allowed shadow-none' 
                  : 'bg-[#1a1a1a] text-white hover:bg-orange-600 hover:shadow-orange-200 active:scale-[0.98]'
              }`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Gelecek Hazırlanıyor...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  Gelecekteki Mesleğimi Gör
                </>
              )}
            </button>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </motion.div>
            )}
          </motion.div>

          {/* Right Column: Result */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:sticky lg:top-12"
          >
            <div className="bg-white p-4 rounded-[40px] shadow-2xl border border-[#eee] overflow-hidden">
              <div className="relative aspect-[3/4] rounded-[32px] bg-[#f5f5f5] overflow-hidden group">
                <AnimatePresence mode="wait">
                  {resultImage ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full h-full"
                    >
                      <img 
                        src={resultImage} 
                        alt="Gelecek Portresi" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-6 left-6 right-6 flex gap-3">
                        <button 
                          onClick={downloadImage}
                          className="flex-1 bg-white/90 backdrop-blur-md text-[#1a1a1a] py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white transition-colors shadow-lg"
                        >
                          <Download className="w-5 h-5" />
                          İndir
                        </button>
                        <button 
                          onClick={reset}
                          className="w-12 h-12 bg-black/20 backdrop-blur-md text-white rounded-xl flex items-center justify-center hover:bg-black/40 transition-colors shadow-lg"
                        >
                          <RefreshCw className="w-5 h-5" />
                        </button>
                      </div>
                    </motion.div>
                  ) : isGenerating ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full h-full flex flex-col items-center justify-center p-12 text-center"
                    >
                      <div className="relative mb-8">
                        <div className="w-24 h-24 rounded-full border-4 border-orange-100 border-t-orange-500 animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <User className="w-10 h-10 text-orange-200" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold mb-3">Vizyonunuz Oluşturuluyor</h3>
                      <p className="text-sm text-[#999] leading-relaxed">
                        Yapay zeka yüz hatlarınızı analiz ediyor ve sizi {selectedProfession.label} olarak yeniden hayal ediyor...
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full h-full flex flex-col items-center justify-center p-12 text-center text-[#999]"
                    >
                      <div className="w-20 h-20 rounded-full bg-[#f0f0f0] flex items-center justify-center mb-6">
                        <Camera className="w-10 h-10" />
                      </div>
                      <p className="text-lg font-medium">Gelecek Portreniz Burada Görünecek</p>
                      <p className="text-sm mt-2">Fotoğraf yükleyin ve butona basın.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Features List */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-[#eee] flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#999]">Kimlik Koruma</p>
                  <p className="text-sm font-semibold">Yüz Hatları Korunur</p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#eee] flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#999]">Profesyonel</p>
                  <p className="text-sm font-semibold">Gerçekçi Kıyafetler</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-[#eee] text-center text-[#999] text-sm">
        <p>© 2026 Gelecek Kariyerim • Yapay Zeka ile Geleceğinizi Keşfedin</p>
      </footer>
    </div>
  );
}
