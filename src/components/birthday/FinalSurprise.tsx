import { useMemo } from "react";
import { motion } from "framer-motion";
import { useBirthdayStore } from "@/features/core/store/useBirthdayStore";
import { Heart, Stars, Video, Sparkles, Download } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { getYouTubeEmbedUrl } from "@/lib/utils";
import { useTranslation } from "@/i18n";
import { getBigWishes } from "@/features/core/store/SuperPersonalizedLogic";
import { getTemplateEmojiKit } from "@/config/emojiKits";
import { openPrintableLetter } from "@/utils/letterPdf";

import { isRealImageUrl, normalizeImageUrl, isValidVideoUrl } from "@/utils/mediaUtils";

export const FinalSurprise = () => {
    const { config } = useBirthdayStore();
    const { isHindi, isBengali, isFrench, language } = useTranslation();
    const isMobile = useIsMobile();
    const allMemories = useMemo(() => config.specialMemories || [], [config.specialMemories]);
    const memories = useMemo(() => {
        return allMemories
            .map(m => ({
                text: m.text,
                image: m.image ? normalizeImageUrl(m.image) : undefined,
            }))
            .filter(m => m.text && (isRealImageUrl(m.image) || !m.image));
    }, [allMemories]);
    const hasMemories = memories.length > 0;
    const primaryColor = config.favoriteColor || "#ff0080";
    const isValidVideo = isValidVideoUrl(config.finalVideoUrl);
    const finalVideoEmbed = isValidVideo && config.finalVideoUrl ? getYouTubeEmbedUrl(config.finalVideoUrl) : "";
    const finalVideoSrc = finalVideoEmbed.includes("youtube.com/embed")
        ? `${finalVideoEmbed}?autoplay=0&controls=1&rel=0`
        : finalVideoEmbed;
    const hasValidVideo = Boolean(isValidVideo && finalVideoSrc);

    const bigWishes = useMemo(
        () => config.birthdayWishes?.length
            ? config.birthdayWishes.map((wish) => ({ emoji: "💜", wish }))
            : getBigWishes(
                config.name || (isFrench ? "Toi" : isBengali ? "প্রিয়" : isHindi ? "प्रिय" : "You"),
                config.relationship || "partner",
                config.gender || "female",
                config.interests || [],
                language
            ),
        [config.birthdayWishes, config.name, config.relationship, config.gender, config.interests, language, isFrench, isBengali, isHindi]
    );
    const emojiKit = useMemo(() => getTemplateEmojiKit(config), [config]);
    const handleDownloadLetter = () => {
        const opened = openPrintableLetter(
            config.letterTitle || `A Letter for ${config.name}`,
            config.letterOverride || "",
            config.senderName || ""
        );
        if (!opened) {
            window.alert("Please allow pop-ups for this site, then choose “Save as PDF” in the print dialog.");
        }
    };

    return (<section className="relative z-20 py-32 px-4 overflow-hidden" aria-label="Final Surprise and Memories">
      <div className="max-w-6xl mx-auto">
        {hasMemories && (<>
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-20">
            <h2 className="font-display text-5xl md:text-8xl font-black mb-6 bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent">
              {isFrench ? "Notre histoire" : isBengali ? "আমাদের গল্প" : isHindi ? "हमारी कहानी" : "Our story, from 6th standard to now"}
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-32">
            {memories.map((memory, i) => (<motion.div key={i} initial={{ opacity: 0, y: 50, rotate: i % 2 === 0 ? -2 : 2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }} whileHover={!isMobile ? { scale: 1.03, y: -6 } : undefined} className={`group relative ${memory.image ? "aspect-[4/5]" : "min-h-64"} bg-white/5 border border-white/10 p-4 rounded-3xl backdrop-blur-sm sm:backdrop-blur-md overflow-hidden shadow-2xl`}>
                {memory.image ? (
                  <img
                    src={memory.image}
                    alt={memory.text || `Special celebration memory ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const imgEl = e.currentTarget as HTMLImageElement;
                      const gDriveMatch = imgEl.src.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
                      if (gDriveMatch && !imgEl.src.includes('drive.google.com/thumbnail')) {
                        imgEl.src = `https://drive.google.com/thumbnail?id=${gDriveMatch[1]}&sz=w1200`;
                        return;
                      }
                      imgEl.style.opacity = '0.35';
                    }}
                    className="w-full h-full object-cover rounded-2xl grayscale group-hover:grayscale-0 transition-all duration-700"
                  />
                ) : null}
                {memory.image && <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"/>}
                <div className={memory.image ? "absolute bottom-8 left-8 right-8" : "relative flex min-h-56 items-center"}>
                  <p className={`font-display font-semibold text-white leading-relaxed ${memory.image ? "text-xl md:text-2xl drop-shadow-lg" : "text-base sm:text-lg"}`}>
                    {memory.text}
                  </p>
                </div>
              </motion.div>))}
          </div>
        </>)}

        {hasValidVideo && (<motion.div initial={{ opacity: 0, scale: isMobile ? 1 : 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className={isMobile ? "relative max-w-4xl mx-auto rounded-[2rem] overflow-hidden border border-white/20 shadow-[0_0_60px_-20px_var(--color-primary)] bg-black/80" : "relative max-w-4xl mx-auto rounded-[3rem] overflow-hidden border border-white/20 shadow-[0_0_100px_-20px_var(--color-primary)] bg-black/40 backdrop-blur-md"}>
            <div className="aspect-video w-full">
              <iframe src={finalVideoSrc} loading="lazy" className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title="Final Surprise Video"/>
            </div>
            <div className="p-10 text-center bg-gradient-to-t from-black/80 to-transparent">
              <h3 className="font-display text-2xl md:text-4xl font-black mb-4">{isFrench ? "L'Ultime Surprise 🎬" : isBengali ? "শেষ সারপ্রাইজ 🎬" : isHindi ? "आखरी सरप्राइज 🎬" : "The Final Surprise 🎬"}</h3>
              <p className="text-lg md:text-xl text-white/60 font-light">{isFrench ? "Une petite touche spéciale pour illuminer votre cœur et faire sourire votre âme." : isBengali ? "আপনার মুখে একটি মিষ্টি হাসি ফুটিয়ে তোলার জন্য একটি ছোট্ট উপহার।" : isHindi ? "आपके चेहरे पर एक प्यारी सी मुस्कान लाने के लिए एक छोटा सा तोहफा।" : "A little something extra to make your heart smile."}</p>
            </div>
          </motion.div>)}

        {/* Personalized Big Wishes 3D Glassmorphic Showcase */}
        {bigWishes.length > 0 && (
          <div className="mt-24 max-w-4xl mx-auto" style={{ perspective: "1200px" }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {bigWishes.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  whileHover={!isMobile ? { y: -6, rotateX: 4, rotateY: idx % 2 === 0 ? -4 : 4, scale: 1.02 } : undefined}
                  className="relative p-6 sm:p-7 rounded-3xl border border-white/15 bg-white/[0.04] backdrop-blur-sm sm:backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex items-start gap-4 text-left overflow-hidden"
                  style={{
                    transformStyle: "preserve-3d",
                    boxShadow: `0 20px 50px rgba(0,0,0,0.45), inset 0 0 24px ${primaryColor}1A`,
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-white/20 shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${primaryColor}40, rgba(255,255,255,0.08))`,
                    }}
                  >
                    {item.emoji}
                  </div>
                  <p className="text-base sm:text-lg text-white/90 font-medium leading-relaxed">
                    {item.wish}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-28 text-center space-y-12 pb-40">
          <motion.div animate={isMobile ? { scale: [1, 1.05, 1], rotate: [0, 0, 0] } : { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }} transition={{ duration: isMobile ? 6 : 4, repeat: Infinity, ease: "easeInOut" }} className="inline-block">
            <Heart size={80} fill={primaryColor} className="text-primary drop-shadow-[0_0_30px_var(--color-primary)]"/>
          </motion.div>
          <div className="space-y-6">
            <h2 className="font-display text-4xl md:text-7xl font-black tracking-tight leading-tight" style={{ color: primaryColor }}>
              {config.birthdayClosingMessage || (isFrench ? "Joyeux anniversaire" : isBengali ? "শুভ জন্মদিন" : isHindi ? "जन्मदिन मुबारक" : `Happy Birthday, ${config.name}.`)}
            </h2>
            {config.letterOverride && (
              <button type="button" onClick={handleDownloadLetter} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors">
                <Download size={18} aria-hidden="true" />
                Save the letter as PDF
              </button>
            )}
          </div>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xl">
            {(emojiKit.celebration || []).slice(0, 6).map((em, idx) => (
              <span
                key={idx}
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shadow-md"
              >
                {em}
              </span>
            ))}
          </div>
          <div className={`flex justify-center gap-8 text-white/20 ${isMobile ? 'opacity-70' : ''}`}>
            <Stars size={32} className={isMobile ? "" : "animate-spin-slow"}/>
            <Sparkles size={32} className={isMobile ? "" : "animate-pulse"}/>
            <Video size={32} className={isMobile ? "" : "animate-bounce"}/>
          </div>
        </motion.div>
      </div>
    </section>);
};
