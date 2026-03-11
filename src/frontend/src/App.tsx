import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Languages,
  Locate,
  MapPin,
  Moon,
  Navigation,
  Phone,
  Search,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { campusLocations, emergencyContacts } from "./data/locations";
import type { CampusLocation } from "./data/locations";

type View = "welcome" | "map" | "navigation";
type Lang = "en" | "mr";
type Category =
  | "All"
  | "Department"
  | "Facility"
  | "Office"
  | "Hostel"
  | "EventLocation";

const CATEGORY_LABELS: Record<Category, { en: string; mr: string }> = {
  All: { en: "All", mr: "सर्व" },
  Department: { en: "Departments", mr: "विभाग" },
  Facility: { en: "Facilities", mr: "सुविधा" },
  Office: { en: "Offices", mr: "कार्यालये" },
  Hostel: { en: "Hostels", mr: "वसतिगृहे" },
  EventLocation: { en: "Events", mr: "कार्यक्रम" },
};

const CATEGORIES: Category[] = [
  "All",
  "Department",
  "Facility",
  "Office",
  "Hostel",
  "EventLocation",
];

export default function App() {
  const [view, setView] = useState<View>("welcome");
  const [lang, setLang] = useState<Lang>("en");
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("rit-dark") === "true";
  });
  const [selectedLocation, setSelectedLocation] =
    useState<CampusLocation | null>(null);
  const [navigatingTo, setNavigatingTo] = useState<CampusLocation | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  const [showNearest, setShowNearest] = useState(false);
  const [activeNavTab, setActiveNavTab] = useState<
    "map" | "search" | "categories" | "emergency"
  >("map");
  const [currentStep, setCurrentStep] = useState(0);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("rit-dark", String(darkMode));
  }, [darkMode]);

  const t = (en: string, mr: string) => (lang === "mr" ? mr : en);

  const filteredLocations = useMemo(() => {
    return campusLocations.filter((loc) => {
      const matchesCategory =
        activeCategory === "All" || loc.category === activeCategory;
      const matchesSearch =
        !searchQuery ||
        loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.nameMarathi.includes(searchQuery) ||
        loc.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const nearestFacilities = useMemo(() => {
    return [...campusLocations]
      .filter((l) => l.id !== 1)
      .sort((a, b) => a.walkTime - b.walkTime)
      .slice(0, 3);
  }, []);

  const speakDirections = (location: CampusLocation) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const steps = lang === "mr" ? location.directionsMR : location.directions;
    const text = steps.join(". ");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "mr" ? "mr-IN" : "en-IN";
    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  };

  const handleGetDirections = (loc: CampusLocation) => {
    setNavigatingTo(loc);
    setSelectedLocation(null);
    setCurrentStep(0);
    setView("navigation");
    if (voiceEnabled) speakDirections(loc);
  };

  const handleMarkerClick = (loc: CampusLocation) => {
    setSelectedLocation(loc);
    setShowNearest(false);
  };

  const handleBackFromNav = () => {
    stopSpeech();
    setNavigatingTo(null);
    setView("map");
  };

  const toggleVoice = () => {
    if (voiceEnabled) {
      stopSpeech();
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
      if (navigatingTo) speakDirections(navigatingTo);
    }
  };

  // ---------- WELCOME SCREEN ----------
  if (view === "welcome") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-[#0d1f3c]">
        {/* Animated background blobs */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute w-96 h-96 rounded-full opacity-20 blur-3xl"
            style={{ background: "#1e40af", top: "-10%", left: "-10%" }}
          />
          <div
            className="absolute w-80 h-80 rounded-full opacity-15 blur-3xl"
            style={{ background: "#f97316", bottom: "5%", right: "-5%" }}
          />
          <div
            className="absolute w-64 h-64 rounded-full opacity-10 blur-2xl"
            style={{ background: "#3b82f6", top: "40%", left: "40%" }}
          />
        </div>

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 flex flex-col items-center px-6 text-center">
          {/* Logo */}
          <div className="fade-in-up fade-in-up-delay-1 mb-6">
            <div className="w-28 h-28 rounded-full overflow-hidden shadow-2xl border-4 border-orange-400/40">
              <img
                src="/assets/generated/rit-logo-transparent.dim_200x200.png"
                alt="RIT Logo"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Badge */}
          <div className="fade-in-up fade-in-up-delay-1 mb-3">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider"
              style={{
                background: "rgba(249,115,22,0.2)",
                color: "#fb923c",
                border: "1px solid rgba(249,115,22,0.3)",
              }}
            >
              <Navigation className="w-3 h-3" />
              SMART CAMPUS NAVIGATOR
            </span>
          </div>

          {/* Title */}
          <h1 className="fade-in-up fade-in-up-delay-2 font-heading text-3xl md:text-4xl font-bold text-white mb-2 leading-tight">
            Rajaram Institute
            <br />
            of Technology
          </h1>
          <p className="fade-in-up fade-in-up-delay-2 text-blue-200/80 text-sm mb-1 font-body">
            Islampur, Maharashtra
          </p>

          {/* Divider */}
          <div className="fade-in-up fade-in-up-delay-3 flex items-center gap-3 my-6 w-full max-w-xs">
            <div
              className="h-px flex-1"
              style={{ background: "rgba(255,255,255,0.15)" }}
            />
            <span className="text-blue-300/50 text-xs">WELCOME</span>
            <div
              className="h-px flex-1"
              style={{ background: "rgba(255,255,255,0.15)" }}
            />
          </div>

          {/* Stats row */}
          <div className="fade-in-up fade-in-up-delay-3 flex gap-6 mb-8">
            {[
              { val: "12", label: t("Locations", "ठिकाणे") },
              { val: "4", label: t("Departments", "विभाग") },
              { val: "5", label: t("Facilities", "सुविधा") },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-bold text-orange-400 font-heading">
                  {s.val}
                </div>
                <div className="text-xs text-blue-200/60">{s.label}</div>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <button
            type="button"
            data-ocid="welcome.primary_button"
            onClick={() => setView("map")}
            className="fade-in-up fade-in-up-delay-4 w-full max-w-xs py-4 px-8 rounded-2xl font-heading font-bold text-lg text-white shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
            style={{
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              boxShadow: "0 8px 32px rgba(249,115,22,0.4)",
            }}
          >
            <MapPin className="w-5 h-5" />
            {t("Explore Campus", "कॅम्पस एक्सप्लोर करा")}
          </button>

          <p className="fade-in-up fade-in-up-delay-4 mt-4 text-blue-200/40 text-xs">
            {t(
              "Scan QR code at main gate to get started",
              "सुरू करण्यासाठी मुख्य दरवाज्यावर QR कोड स्कॅन करा",
            )}
          </p>
        </div>

        {/* Footer */}
        <div className="absolute bottom-6 text-center w-full">
          <p className="text-blue-200/30 text-xs">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="underline hover:text-blue-200/60 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    );
  }

  // ---------- NAVIGATION VIEW ----------
  if (view === "navigation" && navigatingTo) {
    const steps =
      lang === "mr" ? navigatingTo.directionsMR : navigatingTo.directions;
    return (
      <div className="min-h-screen bg-background flex flex-col">
        {/* Nav Header */}
        <div
          className="flex items-center justify-between px-4 py-3 text-white"
          style={{ background: "linear-gradient(135deg, #0d1f3c, #1e3a5f)" }}
        >
          <button
            type="button"
            data-ocid="nav.cancel_button"
            onClick={handleBackFromNav}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <div className="font-heading font-bold text-sm">
              {t("Navigating to", "नेव्हिगेट करत आहे")}
            </div>
            <div className="text-orange-400 font-semibold text-base">
              {lang === "mr" ? navigatingTo.nameMarathi : navigatingTo.name}
            </div>
          </div>
          <button
            type="button"
            data-ocid="nav.toggle"
            onClick={toggleVoice}
            className={`p-2 rounded-full transition-colors ${
              voiceEnabled
                ? "bg-orange-500 text-white"
                : "hover:bg-white/10 text-white/70"
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Map with route */}
        <div
          className="relative bg-muted overflow-hidden"
          style={{ height: "45vw", minHeight: 180, maxHeight: 280 }}
        >
          <CampusMapSVG
            locations={campusLocations}
            selectedLocation={navigatingTo}
            navigatingTo={navigatingTo}
            onMarkerClick={handleMarkerClick}
            lang={lang}
            darkMode={darkMode}
          />
        </div>

        {/* Walk time badge */}
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white"
              style={{ background: navigatingTo.color }}
            >
              <span className="text-base">{navigatingTo.icon}</span>
            </div>
            <div>
              <div className="font-heading font-bold text-foreground text-sm">
                {lang === "mr" ? navigatingTo.nameMarathi : navigatingTo.name}
              </div>
              <div className="text-muted-foreground text-xs flex items-center gap-1">
                <Navigation className="w-3 h-3" />
                {navigatingTo.walkTime === 0
                  ? t("You are here", "तुम्ही इथे आहात")
                  : t(
                      `~${navigatingTo.walkTime} min walk`,
                      `~${navigatingTo.walkTime} मिनिट चालणे`,
                    )}
              </div>
            </div>
          </div>
        </div>

        {/* Step-by-step directions */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <div className="font-heading font-semibold text-foreground text-sm mb-3">
            {t("Step-by-step directions", "टप्प्याटप्प्याने दिशानिर्देश")}
          </div>
          <div className="space-y-2">
            {steps.map((step, i) => (
              <button
                // biome-ignore lint/suspicious/noArrayIndexKey: steps array is static per location
                key={i}
                type="button"
                onClick={() => setCurrentStep(i)}
                className={`w-full flex items-start gap-3 p-3 rounded-xl transition-all ${
                  currentStep === i
                    ? "bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700"
                    : "bg-card border border-border hover:border-orange-200"
                }`}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                  style={{
                    background:
                      currentStep === i
                        ? navigatingTo.color
                        : "oklch(var(--muted))",
                    color:
                      currentStep === i
                        ? "white"
                        : "oklch(var(--muted-foreground))",
                  }}
                >
                  {i + 1}
                </div>
                <p
                  className={`text-sm text-left ${
                    currentStep === i
                      ? "text-foreground font-medium"
                      : "text-muted-foreground"
                  }`}
                >
                  {step}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom action */}
        <div className="px-4 pb-6 pt-3 border-t border-border">
          <button
            type="button"
            onClick={handleBackFromNav}
            className="w-full py-3 rounded-2xl font-heading font-semibold text-white flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #0d1f3c, #1e3a5f)" }}
          >
            <ArrowLeft className="w-4 h-4" />
            {t("Back to Map", "नकाशावर परत जा")}
          </button>
        </div>
      </div>
    );
  }

  // ---------- MAP VIEW ----------
  const searchResults =
    searchQuery.length > 0
      ? campusLocations.filter(
          (l) =>
            l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            l.nameMarathi.includes(searchQuery),
        )
      : [];

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto relative overflow-hidden">
      {/* Top bar */}
      <div
        className="flex items-center gap-2 px-3 pt-10 pb-3 sticky top-0 z-30"
        style={{
          background:
            "linear-gradient(180deg, #0d1f3c 0%, rgba(13,31,60,0.97) 100%)",
        }}
      >
        {/* Back to welcome */}
        <button
          type="button"
          onClick={() => setView("welcome")}
          className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {/* Search bar */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
          <input
            data-ocid="map.search_input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("Search locations...", "ठिकाणे शोधा...")}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm font-body text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-orange-400"
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          />
        </div>

        {/* Lang toggle */}
        <button
          type="button"
          onClick={() => setLang(lang === "en" ? "mr" : "en")}
          className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          title="Toggle Language"
        >
          <Languages className="w-4 h-4" />
        </button>

        {/* Dark mode toggle */}
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          {darkMode ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Search results dropdown */}
      {searchResults.length > 0 && (
        <div className="absolute top-[72px] left-0 right-0 z-40 mx-3 bg-card rounded-xl shadow-2xl border border-border overflow-hidden">
          {searchResults.map((loc, i) => (
            <button
              key={loc.id}
              type="button"
              data-ocid={`search.item.${i + 1}`}
              onClick={() => {
                setSelectedLocation(loc);
                setSearchQuery("");
                setActiveNavTab("map");
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors border-b border-border last:border-0 text-left"
            >
              <span className="text-xl">{loc.icon}</span>
              <div>
                <div className="font-medium text-sm text-foreground">
                  {lang === "mr" ? loc.nameMarathi : loc.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {loc.category}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
            </button>
          ))}
        </div>
      )}

      {/* Category filter chips */}
      <div
        className="px-3 py-2 overflow-x-auto flex gap-2 scrollbar-none shrink-0"
        style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}
      >
        {CATEGORIES.map((cat, i) => (
          <button
            key={cat}
            type="button"
            data-ocid={`category.tab.${i + 1}`}
            onClick={() => setActiveCategory(cat)}
            className={`flex-none px-3 py-1.5 rounded-full text-xs font-semibold font-heading transition-all ${
              activeCategory === cat
                ? "text-white shadow-md"
                : "bg-card text-muted-foreground border border-border hover:border-orange-300"
            }`}
            style={
              activeCategory === cat
                ? { background: "linear-gradient(135deg, #1e3a5f, #2563eb)" }
                : {}
            }
          >
            {CATEGORY_LABELS[cat][lang]}
          </button>
        ))}
      </div>

      {/* Map area */}
      <div
        className="relative flex-1 min-h-0 overflow-hidden"
        style={{ minHeight: 320 }}
      >
        <CampusMapSVG
          locations={filteredLocations}
          selectedLocation={selectedLocation}
          navigatingTo={null}
          onMarkerClick={handleMarkerClick}
          lang={lang}
          darkMode={darkMode}
        />

        {/* Nearest facility button */}
        <button
          type="button"
          onClick={() => {
            setShowNearest(!showNearest);
            setSelectedLocation(null);
          }}
          className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white shadow-lg transition-all hover:scale-105 active:scale-95"
          style={{
            background: "linear-gradient(135deg, #0d1f3c, #1e3a5f)",
            border: "1px solid rgba(249,115,22,0.4)",
          }}
        >
          <Locate className="w-3.5 h-3.5 text-orange-400" />
          {t("Nearest", "जवळचे")}
        </button>
      </div>

      {/* Nearest facilities panel */}
      {showNearest && (
        <div className="absolute bottom-16 left-3 right-3 z-30 bg-card rounded-2xl shadow-2xl border border-border p-4 slide-up">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-bold text-foreground text-sm">
              {t("Nearest Locations", "जवळची ठिकाणे")}
            </h3>
            <button type="button" onClick={() => setShowNearest(false)}>
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
          <div className="space-y-2">
            {nearestFacilities.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => {
                  setSelectedLocation(loc);
                  setShowNearest(false);
                }}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-muted transition-colors"
              >
                <span className="text-lg">{loc.icon}</span>
                <div className="text-left flex-1">
                  <div className="text-sm font-medium text-foreground">
                    {lang === "mr" ? loc.nameMarathi : loc.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ~{loc.walkTime} {t("min walk", "मिनिट चालणे")}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Location detail bottom sheet */}
      {selectedLocation && (
        <div className="absolute bottom-14 left-0 right-0 z-30 px-3 pb-2">
          <div className="bg-card rounded-2xl shadow-2xl border border-border overflow-hidden slide-up">
            {/* Color strip */}
            <div
              className="h-1.5 w-full"
              style={{ background: selectedLocation.color }}
            />
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                    style={{ background: `${selectedLocation.color}20` }}
                  >
                    {selectedLocation.icon}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-foreground text-base leading-tight">
                      {lang === "mr"
                        ? selectedLocation.nameMarathi
                        : selectedLocation.name}
                    </h3>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: `${selectedLocation.color}20`,
                        color: selectedLocation.color,
                      }}
                    >
                      {selectedLocation.category}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  data-ocid="location.close_button"
                  onClick={() => setSelectedLocation(null)}
                  className="p-1.5 rounded-full hover:bg-muted transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {lang === "mr"
                  ? selectedLocation.descriptionMarathi
                  : selectedLocation.description}
              </p>

              {selectedLocation.walkTime > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
                  <Navigation className="w-3 h-3" />
                  <span>
                    {t(
                      `~${selectedLocation.walkTime} min walk from Main Gate`,
                      `मुख्य दरवाज्यापासून ~${selectedLocation.walkTime} मिनिट चालणे`,
                    )}
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  data-ocid="location.primary_button"
                  onClick={() => handleGetDirections(selectedLocation)}
                  className="flex-1 py-3 rounded-xl font-heading font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95"
                  style={{
                    background: `linear-gradient(135deg, ${selectedLocation.color}, ${selectedLocation.color}cc)`,
                  }}
                >
                  <Navigation className="w-4 h-4" />
                  {t("Get Directions", "दिशा मिळवा")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Emergency modal */}
      {showEmergency && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: backdrop dismiss */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowEmergency(false)}
          />
          <div
            data-ocid="emergency.dialog"
            className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl border border-border px-4 pt-4 pb-8 slide-up"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                </div>
                <h3 className="font-heading font-bold text-foreground">
                  {t("Emergency Contacts", "आपत्कालीन संपर्क")}
                </h3>
              </div>
              <button
                type="button"
                data-ocid="emergency.close_button"
                onClick={() => setShowEmergency(false)}
                className="p-2 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-2">
              {emergencyContacts.map((contact) => (
                <a
                  key={contact.name}
                  href={`tel:${contact.phone}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <div>
                    <div className="font-medium text-sm text-foreground">
                      {lang === "mr" ? contact.nameMarathi : contact.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {contact.phone}
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-red-500" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom navigation bar */}
      <nav className="sticky bottom-0 z-20 border-t border-border bg-card flex items-center">
        {(
          [
            { id: "map", icon: "🗺️", en: "Map", mr: "नकाशा" },
            { id: "search", icon: "🔍", en: "Search", mr: "शोध" },
            { id: "categories", icon: "📋", en: "Categories", mr: "श्रेणी" },
            { id: "emergency", icon: "🚨", en: "Emergency", mr: "आपत्काल" },
          ] as const
        ).map((tab, i) => (
          <button
            key={tab.id}
            type="button"
            data-ocid={`map.tab.${i + 1}`}
            onClick={() => {
              if (tab.id === "emergency") {
                setShowEmergency(true);
              } else {
                setActiveNavTab(tab.id);
              }
            }}
            className={`flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors ${
              tab.id === "emergency"
                ? "text-red-500"
                : activeNavTab === tab.id
                  ? "text-orange-500"
                  : "text-muted-foreground"
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span className="text-[10px] font-semibold font-heading">
              {lang === "mr" ? tab.mr : tab.en}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

// ---- SVG Campus Map Component ----
function CampusMapSVG({
  locations,
  selectedLocation,
  navigatingTo,
  onMarkerClick,
  lang,
  darkMode,
}: {
  locations: CampusLocation[];
  selectedLocation: CampusLocation | null;
  navigatingTo: CampusLocation | null;
  onMarkerClick: (loc: CampusLocation) => void;
  lang: Lang;
  darkMode: boolean;
}) {
  const allLocations = campusLocations;

  return (
    <svg
      viewBox="0 0 700 500"
      className="w-full h-full"
      role="img"
      aria-label="RIT Campus Map"
      style={{ background: darkMode ? "#0d1a2d" : "#e8f4e8" }}
    >
      <title>RIT Campus Map</title>
      {/* Campus ground */}
      <rect
        x="40"
        y="40"
        width="620"
        height="420"
        rx="16"
        fill={darkMode ? "#112030" : "#d4edda"}
      />

      {/* Green zones */}
      <rect
        x="80"
        y="60"
        width="160"
        height="120"
        rx="8"
        fill={darkMode ? "#1a3a2a" : "#a8d5a2"}
        opacity="0.7"
      />
      <rect
        x="460"
        y="60"
        width="160"
        height="120"
        rx="8"
        fill={darkMode ? "#1a3a2a" : "#a8d5a2"}
        opacity="0.7"
      />
      <rect
        x="80"
        y="360"
        width="100"
        height="80"
        rx="8"
        fill={darkMode ? "#1a3a2a" : "#a8d5a2"}
        opacity="0.5"
      />

      {/* Roads */}
      <line
        x1="350"
        y1="470"
        x2="350"
        y2="370"
        stroke={darkMode ? "#334155" : "#b0c4b8"}
        strokeWidth="18"
        strokeLinecap="round"
      />
      <line
        x1="100"
        y1="370"
        x2="600"
        y2="370"
        stroke={darkMode ? "#334155" : "#b0c4b8"}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <line
        x1="200"
        y1="370"
        x2="200"
        y2="100"
        stroke={darkMode ? "#334155" : "#b0c4b8"}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <line
        x1="540"
        y1="370"
        x2="540"
        y2="120"
        stroke={darkMode ? "#334155" : "#b0c4b8"}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <line
        x1="420"
        y1="470"
        x2="500"
        y2="470"
        stroke={darkMode ? "#334155" : "#b0c4b8"}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <line
        x1="500"
        y1="470"
        x2="500"
        y2="380"
        stroke={darkMode ? "#334155" : "#b0c4b8"}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <line
        x1="280"
        y1="370"
        x2="280"
        y2="200"
        stroke={darkMode ? "#2d3f50" : "#c4d4c8"}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <line
        x1="420"
        y1="370"
        x2="420"
        y2="200"
        stroke={darkMode ? "#2d3f50" : "#c4d4c8"}
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* Road center lines */}
      <line
        x1="350"
        y1="470"
        x2="350"
        y2="370"
        stroke="white"
        strokeWidth="2"
        strokeDasharray="8 8"
        opacity="0.3"
      />
      <line
        x1="100"
        y1="370"
        x2="600"
        y2="370"
        stroke="white"
        strokeWidth="1.5"
        strokeDasharray="8 8"
        opacity="0.25"
      />

      {/* Roundabout */}
      <circle
        cx="350"
        cy="370"
        r="22"
        fill={darkMode ? "#1e3048" : "#c0d4c4"}
        stroke={darkMode ? "#334155" : "#a0b8a4"}
        strokeWidth="8"
      />
      <circle
        cx="350"
        cy="370"
        r="12"
        fill={darkMode ? "#152535" : "#90b897"}
      />

      {/* Buildings */}
      <rect
        x="230"
        y="205"
        width="120"
        height="140"
        rx="10"
        fill={darkMode ? "#1a2d3f" : "#ddeeff"}
        stroke={darkMode ? "#2d4a60" : "#9bb8d0"}
        strokeWidth="1.5"
      />
      <text
        x="290"
        y="265"
        textAnchor="middle"
        fontSize="8"
        fill={darkMode ? "#6b8fa8" : "#5a7a90"}
        fontFamily="Outfit, sans-serif"
      >
        BLOCK A
      </text>
      <rect
        x="350"
        y="205"
        width="120"
        height="140"
        rx="10"
        fill={darkMode ? "#1a2d3f" : "#ddeeff"}
        stroke={darkMode ? "#2d4a60" : "#9bb8d0"}
        strokeWidth="1.5"
      />
      <text
        x="410"
        y="265"
        textAnchor="middle"
        fontSize="8"
        fill={darkMode ? "#6b8fa8" : "#5a7a90"}
        fontFamily="Outfit, sans-serif"
      >
        BLOCK B
      </text>
      <rect
        x="290"
        y="325"
        width="120"
        height="50"
        rx="8"
        fill={darkMode ? "#1a2a40" : "#dce8f8"}
        stroke={darkMode ? "#2d4060" : "#8aa8c8"}
        strokeWidth="1.5"
      />
      <rect
        x="140"
        y="245"
        width="110"
        height="70"
        rx="8"
        fill={darkMode ? "#2a1a3a" : "#ede0ff"}
        stroke={darkMode ? "#4a2a6a" : "#c0a0e0"}
        strokeWidth="1.5"
      />
      <rect
        x="420"
        y="245"
        width="110"
        height="70"
        rx="8"
        fill={darkMode ? "#3a2a1a" : "#fff3dc"}
        stroke={darkMode ? "#6a4a2a" : "#e0c080"}
        strokeWidth="1.5"
      />
      <rect
        x="130"
        y="130"
        width="130"
        height="100"
        rx="12"
        fill={darkMode ? "#3a1a28" : "#ffe0f0"}
        stroke={darkMode ? "#6a2a48" : "#e090c0"}
        strokeWidth="1.5"
      />
      <rect
        x="450"
        y="385"
        width="90"
        height="60"
        rx="8"
        fill={darkMode ? "#252535" : "#eeeeee"}
        stroke={darkMode ? "#404055" : "#aaaaaa"}
        strokeWidth="1.5"
      />
      <text
        x="495"
        y="420"
        textAnchor="middle"
        fontSize="9"
        fill={darkMode ? "#888" : "#777"}
        fontFamily="Outfit, sans-serif"
      >
        PARKING
      </text>
      <rect
        x="530"
        y="130"
        width="90"
        height="80"
        rx="10"
        fill={darkMode ? "#1a2a3a" : "#d0eeff"}
        stroke={darkMode ? "#2a4060" : "#80b8e0"}
        strokeWidth="1.5"
      />
      <rect
        x="55"
        y="110"
        width="90"
        height="80"
        rx="10"
        fill={darkMode ? "#3a1a28" : "#ffd8e0"}
        stroke={darkMode ? "#6a2a48" : "#f09090"}
        strokeWidth="1.5"
      />
      <rect
        x="320"
        y="455"
        width="60"
        height="40"
        rx="4"
        fill={darkMode ? "#334155" : "#b0c4b8"}
      />

      {/* Building labels */}
      <text
        x="290"
        y="352"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#7a9ab8" : "#4a6a88"}
        fontFamily="Outfit"
      >
        ADMIN
      </text>
      <text
        x="195"
        y="278"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#9a7ab8" : "#6a4a88"}
        fontFamily="Outfit"
      >
        LIBRARY
      </text>
      <text
        x="475"
        y="278"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#b89a3a" : "#8a6a20"}
        fontFamily="Outfit"
      >
        CANTEEN
      </text>
      <text
        x="195"
        y="177"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#c86090" : "#a84070"}
        fontFamily="Outfit"
      >
        AUDITORIUM
      </text>
      <text
        x="575"
        y="167"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#4a8ab8" : "#2a6a98"}
        fontFamily="Outfit"
      >
        BOY&apos;S
      </text>
      <text
        x="575"
        y="177"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#4a8ab8" : "#2a6a98"}
        fontFamily="Outfit"
      >
        HOSTEL
      </text>
      <text
        x="100"
        y="147"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#c84060" : "#a82040"}
        fontFamily="Outfit"
      >
        GIRL&apos;S
      </text>
      <text
        x="100"
        y="157"
        textAnchor="middle"
        fontSize="7"
        fill={darkMode ? "#c84060" : "#a82040"}
        fontFamily="Outfit"
      >
        HOSTEL
      </text>

      {/* Compass */}
      <g transform="translate(640, 70)">
        <circle
          cx="0"
          cy="0"
          r="18"
          fill={darkMode ? "rgba(13,31,60,0.8)" : "rgba(255,255,255,0.8)"}
          stroke={darkMode ? "#2d4a60" : "#ccc"}
          strokeWidth="1"
        />
        <text
          x="0"
          y="-6"
          textAnchor="middle"
          fontSize="9"
          fontWeight="bold"
          fill="#ef4444"
        >
          N
        </text>
        <line x1="0" y1="-14" x2="0" y2="-3" stroke="#ef4444" strokeWidth="2" />
        <line
          x1="0"
          y1="3"
          x2="0"
          y2="14"
          stroke={darkMode ? "#666" : "#999"}
          strokeWidth="1"
        />
      </g>

      {/* Route line */}
      {navigatingTo?.routePoints && (
        <polyline
          key={navigatingTo.id}
          points={navigatingTo.routePoints}
          fill="none"
          stroke="#f97316"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="route-line"
          opacity="0.9"
        />
      )}

      {/* Location markers */}
      {allLocations.map((loc, idx) => {
        const isVisible = locations.find((l) => l.id === loc.id);
        const isSelected =
          selectedLocation?.id === loc.id || navigatingTo?.id === loc.id;
        const markerIdx = idx + 1;
        return (
          // biome-ignore lint/a11y/useKeyWithClickEvents: SVG map marker interactive element
          <g
            key={loc.id}
            data-ocid={`location.map_marker.${markerIdx}`}
            onClick={() => onMarkerClick(loc)}
            style={{
              cursor: "pointer",
              opacity: isVisible ? 1 : 0.2,
              transition: "opacity 0.3s",
            }}
          >
            {isSelected && (
              <circle
                cx={loc.x}
                cy={loc.y}
                r="22"
                fill={loc.color}
                opacity="0"
                className="pulse-ring"
              />
            )}
            <circle
              cx={loc.x + 1}
              cy={loc.y + 2}
              r="14"
              fill="black"
              opacity="0.15"
            />
            <circle
              cx={loc.x}
              cy={loc.y}
              r="14"
              fill={isSelected ? loc.color : darkMode ? "#1e3048" : "white"}
              stroke={loc.color}
              strokeWidth={isSelected ? 0 : 2.5}
              className={isSelected ? "marker-pulse" : ""}
            />
            <text
              x={loc.x}
              y={loc.y + 5}
              textAnchor="middle"
              fontSize="12"
              style={{ userSelect: "none", pointerEvents: "none" }}
            >
              {loc.icon}
            </text>
            {isSelected && (
              <text
                x={loc.x}
                y={loc.y - 20}
                textAnchor="middle"
                fontSize="9"
                fontWeight="bold"
                fill={loc.color}
                fontFamily="Outfit, sans-serif"
                style={{ pointerEvents: "none" }}
              >
                {lang === "mr" ? loc.nameMarathi : loc.name}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

import type React from "react";
