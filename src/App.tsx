import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bike,
  Zap,
  Truck,
  MapPin,
  UserCheck,
  ShieldCheck,
  Star,
  Phone,
  Mail,
  Clock,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  X,
  Menu,
  HelpCircle,
  Check,
  ArrowRight,
  Compass,
  Instagram,
  Facebook,
  Linkedin,
  Send,
  Sparkles,
  DollarSign,
  AlertCircle,
  Scale,
  Package,
  Search,
  Share2,
  Navigation,
  Database,
  Copy,
  Key,
  Calendar
} from 'lucide-react';
import {
  DAKAR_NEIGHBORHOODS,
  PACKAGE_TYPES,
  DELIVERY_STEPS,
  TESTIMONIALS,
  FAQS,
  type Neighborhood,
  type PackageType
} from './data';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  CartesianGrid
} from 'recharts';
import {
  createDelivery,
  getDeliveryById,
  getRecentDeliveries,
  type DBOrder
} from './lib/firebase';

const DAKAR_DELIVERY_STATS = [
  { date: '01 Juin', volume: 1450, eta: 42, rate: 97.4 },
  { date: '02 Juin', volume: 1590, eta: 40, rate: 98.1 },
  { date: '03 Juin', volume: 1720, eta: 38, rate: 98.5 },
  { date: '04 Juin', volume: 1680, eta: 37, rate: 98.6 },
  { date: '05 Juin', volume: 1890, eta: 35, rate: 99.0 },
  { date: '06 Juin', volume: 2040, eta: 33, rate: 99.2 },
  { date: '07 Juin', volume: 2150, eta: 32, rate: 99.3 },
  { date: '08 Juin', volume: 2110, eta: 30, rate: 99.4 },
  { date: '09 Juin', volume: 2350, eta: 28, rate: 99.6 },
  { date: '10 Juin', volume: 2490, eta: 27, rate: 99.7 },
  { date: '11 Juin', volume: 2650, eta: 25, rate: 99.7 },
  { date: '12 Juin', volume: 2840, eta: 24, rate: 99.8 },
];

export default function App() {
  // Active metric for Recharts Trust Chart
  const [activeChartMetric, setActiveChartMetric] = useState<'volume' | 'eta' | 'rate'>('volume');

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Firebase Live Feed States & DB setup helpers
  const [recentFeed, setRecentFeed] = useState<DBOrder[]>([]);
  const [isFeedLoading, setIsFeedLoading] = useState(false);
  const [copiedBlueprint, setCopiedBlueprint] = useState(false);
  const [showBlueprintPanel, setShowBlueprintPanel] = useState(false);

  const loadRecentFeed = async () => {
    setIsFeedLoading(true);
    try {
      const data = await getRecentDeliveries(6);
      setRecentFeed(data);
    } catch (err) {
      console.error("Error loading Firebase live list:", err);
    } finally {
      setIsFeedLoading(false);
    }
  };

  useEffect(() => {
    loadRecentFeed();
  }, []);

  // Cost Simulator States & Calc Pro Options
  const [source, setSource] = useState<string>('plateau');
  const [destination, setDestination] = useState<string>('almadies');
  const [selectedFormat, setSelectedFormat] = useState<string>('express');
  const [costResult, setCostResult] = useState<number>(3700);
  const [timeResult, setTimeResult] = useState<string>('30 - 45 min');
  
  // Professional Calculator parameters
  const [packageWeight, setPackageWeight] = useState<string>('under_2'); // under_2, 2_10, 10_30, over_30
  const [calcOptions, setCalcOptions] = useState({
    assurance: false,
    priority: false,
    notifications: false,
    cod: false,
  });

  // Checkout Wizard Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [orderSource, setOrderSource] = useState('plateau');
  const [orderDestination, setOrderDestination] = useState('almadies');
  const [orderPackageType, setOrderPackageType] = useState('express');
  const [pickupAddress, setPickupAddress] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [packageName, setPackageName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash'); // cash, orange-money, wave
  const [orderTrackingId, setOrderTrackingId] = useState('');
  const [isOrderingLoader, setIsOrderingLoader] = useState(false);

  // Dedicated Real-Time Tracking States & Handler
  const [trackingSearchQuery, setTrackingSearchQuery] = useState('LX-783-DK');
  const [trackingResult, setTrackingResult] = useState<any>({
    id: 'LX-783-DK',
    status: 'Transit',
    progress: 75,
    sender: 'Mamadou N. (Plateau)',
    receiver: 'Fatou D. (Almadies)',
    packageName: 'Robe de créateur customisée',
    agentName: 'Amadou Sow',
    agentPhone: '+243 86 003 92 77',
    agentVehicle: 'Moto #34 (Dakar Express)',
    currentLocation: 'Corniche Ouest - En face de l\'Université de Dakar',
    eta: '12 min',
    steps: [
      { status: 'valid', label: 'Commande enregistrée', time: '14:24', desc: 'Saisie client validée' },
      { status: 'valid', label: 'Colis collecté', time: '14:38', desc: 'Parti du point de collecte Médina' },
      { status: 'active', label: 'En transit à Dakar', time: 'En cours', desc: 'Sur la Corniche Ouest vers Ngor/Almadies' },
      { status: 'pending', label: 'Livraison finale', time: 'Est: 15:05', desc: 'Notification SMS automatique' }
    ]
  });
  const [isSearchingTrack, setIsSearchingTrack] = useState(false);
  const [trackSearchError, setTrackSearchError] = useState<string | null>(null);

  const handleTrackingSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingSearchQuery.trim()) {
      setTrackSearchError('Saisissez un numéro de suivi svp.');
      return;
    }
    setIsSearchingTrack(true);
    setTrackSearchError(null);

    const query = trackingSearchQuery.trim().toUpperCase();

    try {
      const liveOrder = await getDeliveryById(query);
      if (liveOrder) {
        setIsSearchingTrack(false);
        setTrackingResult({
          id: liveOrder.id,
          status: liveOrder.status,
          progress: liveOrder.progress,
          sender: `${liveOrder.sender_name} (${DAKAR_NEIGHBORHOODS.find(n => n.id === liveOrder.source_neighborhood)?.name || 'Dakar'})`,
          receiver: `${liveOrder.receiver_name} (${DAKAR_NEIGHBORHOODS.find(n => n.id === liveOrder.destination_neighborhood)?.name || 'Dakar'})`,
          packageName: liveOrder.package_name,
          agentName: liveOrder.agent_name || 'Moussa Ndiaye',
          agentPhone: liveOrder.agent_phone || '+221 77 123 45 67',
          agentVehicle: liveOrder.agent_vehicle || 'Moto #88 (Dakar Express)',
          currentLocation: liveOrder.current_location || 'Point de collecte initié',
          eta: liveOrder.time_estimate || 'Calcul en cours',
          steps: [
            { status: 'valid', label: 'Commande enregistrée', time: 'Validé', desc: 'Enregistré en base de données Firebase Firestore' },
            { status: liveOrder.status === 'Collecte' ? 'active' : 'valid', label: 'Colis collecté', time: 'Validé', desc: 'Pris en charge par ' + (liveOrder.agent_name || 'notre agent') },
            { status: liveOrder.status === 'Transit' ? 'active' : liveOrder.status === 'Livré' ? 'valid' : 'pending', label: 'Transit express', time: 'En cours', desc: liveOrder.current_location },
            { status: liveOrder.status === 'Livré' ? 'valid' : 'pending', label: 'Livraison finale', time: 'Est: ' + liveOrder.time_estimate, desc: 'Notification SMS automatique émise' }
          ]
        });
        return;
      }
    } catch (err) {
      console.error("Error seeking tracking ID on Firebase Firestore:", err);
    }

    setTimeout(() => {
      setIsSearchingTrack(false);
      if (query === 'LX-783-DK') {
        setTrackingResult({
          id: 'LX-783-DK',
          status: 'Transit',
          progress: 75,
          sender: 'Mamadou N. (Plateau)',
          receiver: 'Fatou D. (Almadies)',
          packageName: 'Robe de créateur customisée',
          agentName: 'Amadou Sow',
          agentPhone: '+243 86 003 92 77',
          agentVehicle: 'Moto #34',
          currentLocation: 'Corniche Ouest - Près de l\'Université de Dakar',
          eta: '12 min',
          steps: [
            { status: 'valid', label: 'Commande enregistrée', time: '14:24', desc: 'Saisie client validée' },
            { status: 'valid', label: 'Colis collecté', time: '14:38', desc: 'Parti du point de collecte Médina' },
            { status: 'active', label: 'En transit à Dakar', time: 'En cours', desc: 'Sur la Corniche Ouest vers Ngor/Almadies' },
            { status: 'pending', label: 'Livraison finale', time: 'Est: 15:05', desc: 'Remise contre signature' }
          ]
        });
      } else if (query === 'LX-194-DK') {
        setTrackingResult({
          id: 'LX-194-DK',
          status: 'Collecte',
          progress: 35,
          sender: 'Pharmacie du Plateau',
          receiver: 'Résidence Ngor',
          packageName: 'Médicaments urgents & Matériel',
          agentName: 'Ibrahima Diallo',
          agentPhone: '+243 86 003 92 77',
          agentVehicle: 'Moto #08',
          currentLocation: 'Sacré-Cœur 3 - Rond Point',
          eta: '22 min',
          steps: [
            { status: 'valid', label: 'Commande enregistrée', time: '14:10', desc: 'Saisie client validée' },
            { status: 'active', label: 'Collecte en cours', time: 'En cours', desc: 'Livreur sur le point de récupération' },
            { status: 'pending', label: 'Transit à Dakar', time: '--:--', desc: 'Acheminement express sécurisé' },
            { status: 'pending', label: 'Livré', time: '--:--', desc: 'Remis en main propre' }
          ]
        });
      } else if (orderTrackingId && query === orderTrackingId.toUpperCase()) {
        setTrackingResult({
          id: orderTrackingId,
          status: 'Collecte',
          progress: 20,
          sender: `${senderName || 'Moussa Sylla'} (${DAKAR_NEIGHBORHOODS.find(n => n.id === orderSource)?.name || 'Médina'})`,
          receiver: `${receiverName || 'Khadija Camara'} (${DAKAR_NEIGHBORHOODS.find(n => n.id === orderDestination)?.name || 'Almadies'})`,
          packageName: packageName || 'Colis LivrExpress',
          agentName: 'Moussa Ndiaye',
          agentPhone: '+243 86 003 92 77',
          agentVehicle: 'Moto #88',
          currentLocation: `${DAKAR_NEIGHBORHOODS.find(n => n.id === orderSource)?.name || 'Médina'} - Collecte imminente`,
          eta: '28 min',
          steps: [
            { status: 'valid', label: 'Commande validée', time: 'À l\'instant', desc: 'Saisie express validée' },
            { status: 'active', label: 'Livreur en route', time: 'En route', desc: 'Arrivée estimée au point d\'envoi' },
            { status: 'pending', label: 'Transit sécurisé', time: 'En attente', desc: 'Trajet optimisé par GPS' },
            { status: 'pending', label: 'Livraison Remise', time: 'En attente', desc: 'Confirmation SMS envoyée' }
          ]
        });
      } else if (query.startsWith('LX-') && query.endsWith('-DKR')) {
        setTrackingResult({
          id: query,
          status: 'Collecte',
          progress: 15,
          sender: 'Client LivrExpress',
          receiver: 'Destinataire Dakar',
          packageName: 'Colis Standard',
          agentName: 'Modou Diagne',
          agentPhone: '+243 86 003 92 77',
          agentVehicle: 'Moto #14',
          currentLocation: 'Médina - Avenue Blaise Diagne',
          eta: '30 min',
          steps: [
            { status: 'valid', label: 'Commande enregistrée', time: '14:48', desc: 'Saisie client validée' },
            { status: 'active', label: 'Collecte en cours', time: 'En cours', desc: 'Livreur attribué' },
            { status: 'pending', label: 'Transit express', time: '--:--', desc: 'Flux routier fluide' },
            { status: 'pending', label: 'Livré', time: '--:--', desc: 'Code de contrôle requis' }
          ]
        });
      } else {
        setTrackSearchError('ID introuvable. Utilisez "LX-783-DK" ou "LX-194-DK" comme démo.');
        setTrackingResult(null);
      }
    }, 800);
  };

  // Helper to fill modular forms in under 3 seconds
  const fillDemoData = () => {
    setPickupAddress('Avenue Cheikh Anta Diop, Immeuble Horizon, Fann');
    setDeliveryAddress('Villa Rose 45, Almadies (derrière le restaurant Select)');
    setSenderName('Abdoulaye Ndiaye');
    setSenderPhone('775554321');
    setReceiverName('Aminata Diop');
    setReceiverPhone('764441234');
    setPackageName('Documents administratifs & ordinateur portable de rechange');
    setOrderSource('point-e');
    setOrderDestination('almadies');
    setOrderPackageType('express');
    showToast('✨ Formulaire rempli avec succès ! Étape suivante disponible.');
  };

  // Tracking Panel Active Simulator (Hero Showcase)
  const [trackingIndex, setTrackingIndex] = useState(0);
  const trackingStages = [
    { status: 'Création', label: 'Commande enregistrée', time: '14:24', detail: 'Saisie client validée', progress: 15 },
    { status: 'Collecte', label: 'Livreur en route vers l\'expéditeur', time: '14:28', detail: 'Amadou (Moto #34) à Fann Point E', progress: 45 },
    { status: 'Transit', label: 'Colis sécurisé et en transit', time: '14:38', detail: 'Sur la Corniche Ouest (vitesse 45 km/h)', progress: 75 },
    { status: 'Livré', label: 'Colis livré avec succès 🎉', time: '14:52', detail: 'Remis en main propre à Fatou D.', progress: 100 }
  ];

  // FAQ Expand states
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Newsletter state
  const [emailInput, setEmailInput] = useState('');
  const [emailSubscribed, setEmailSubscribed] = useState(false);

  // Contact Toast notification simulate
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto transition for the Hero tracking simulator
  useEffect(() => {
    const interval = setInterval(() => {
      setTrackingIndex((prev) => (prev + 1) % trackingStages.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Simulator core calculation (Pro Calculator)
  useEffect(() => {
    const srcObj = DAKAR_NEIGHBORHOODS.find(n => n.id === source);
    const destObj = DAKAR_NEIGHBORHOODS.find(n => n.id === destination);
    const formatObj = PACKAGE_TYPES.find(p => p.id === selectedFormat);

    if (srcObj && destObj && formatObj) {
      // Basic business logic formula for pricing in FCFA
      let base = formatObj.priceBase;
      let diffFactor = Math.abs(srcObj.distanceFactor - destObj.distanceFactor);
      if (diffFactor === 0) diffFactor = 0.5; // same neighborhood but needs internal transit

      let distanceCharge = Math.round(diffFactor * 1200);

      // Weight Premium
      let weightCharge = 0;
      if (packageWeight === '2_10') weightCharge = 500;
      if (packageWeight === '10_30') weightCharge = 1200;
      if (packageWeight === 'over_30') weightCharge = 2500;

      // Options Premium
      let optionsCharge = 0;
      if (calcOptions.assurance) optionsCharge += 600;
      if (calcOptions.priority) optionsCharge += 1000;
      if (calcOptions.notifications) optionsCharge += 300;
      if (calcOptions.cod) optionsCharge += 500;

      let calculated = base + distanceCharge + weightCharge + optionsCharge;
      
      // enforce clean hundreds
      calculated = Math.ceil(calculated / 100) * 100;

      // safety cap
      if (calculated < 1500) calculated = 1500;

      setCostResult(calculated);

      // Estimate duration
      let baseTime = 25; // mins
      let extra = Math.round(diffFactor * 20);
      if (selectedFormat === 'standard') {
        setTimeResult(`${baseTime + extra + 35} - ${baseTime + extra + 65} min`);
      } else if (selectedFormat === 'express') {
        setTimeResult(`${Math.max(15, baseTime + extra - 10)} - ${baseTime + extra + 10} min`);
      } else {
        setTimeResult(`${baseTime + extra + 50} - ${baseTime + extra + 120} min`);
      }
    }
  }, [source, destination, selectedFormat, packageWeight, calcOptions]);

  // Handle direct scroll to sections
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  // Open checkout modal pre-filled
  const handleOpenCheckout = (sourceVal?: string, destVal?: string, formatVal?: string) => {
    setOrderSource(sourceVal || source);
    setOrderDestination(destVal || destination);
    setOrderPackageType(formatVal || selectedFormat);
    setModalStep(1);
    setIsModalOpen(true);
  };

  // Run order submit with Supabase backup
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsOrderingLoader(true);
    
    const generatedId = `LX-${Math.floor(1000 + Math.random() * 9000)}-DKR`;

    const newOrder: DBOrder = {
      id: generatedId,
      sender_name: senderName || 'Moussa Sylla',
      sender_phone: senderPhone || '+221 77 123 45 67',
      receiver_name: receiverName || 'Khadija Camara',
      receiver_phone: receiverPhone || '+221 78 987 65 43',
      package_name: packageName || 'Colis LivrExpress',
      package_type: orderPackageType,
      source_neighborhood: orderSource,
      destination_neighborhood: orderDestination,
      pickup_address: pickupAddress || 'Dakar Centre',
      delivery_address: deliveryAddress || 'Almadies',
      payment_method: paymentMethod,
      cost: costResult,
      time_estimate: timeResult,
      status: 'Collecte',
      progress: 20,
      agent_name: 'Moussa Ndiaye',
      agent_phone: '+221 77 123 45 67',
      agent_vehicle: 'Moto #88 (Dakar Express)',
      current_location: `${DAKAR_NEIGHBORHOODS.find(n => n.id === orderSource)?.name || 'Dakar'} - Collecte en cours`
    };

    const res = await createDelivery(newOrder);

    // Simulate API delay
    setTimeout(() => {
      setIsOrderingLoader(false);
      setOrderTrackingId(generatedId);
      setModalStep(4); // Order Success Step
      loadRecentFeed(); // Reload recent feed automatically

      if (res.success) {
        showToast("Excellent ! Votre commande est sauvegardée en direct dans votre base de données Firebase Firestore !");
      } else {
        showToast("Une erreur est survenue lors de l'enregistrement dans la base Firestore.");
      }
    }, 1800);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="font-sans text-slate-800 bg-white min-h-screen selection:bg-blue-600 selection:text-white">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-3 border border-slate-700 max-w-sm w-11/12"
          >
            <Sparkles className="text-yellow-400 w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER / NAVIGATION */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="bg-blue-600 text-white p-2.5 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="font-display font-bold text-2xl tracking-tight text-slate-950">
                Livr<span className="text-blue-600">Express</span>
              </span>
              <span className="block text-[10px] font-mono tracking-widest text-slate-400 font-semibold uppercase">Dakar Rapide</span>
            </div>
          </div>

          {/* Desktop Navigation Link */}
          <nav className="hidden lg:flex items-center gap-8">
            <button 
              onClick={() => scrollTo('comment-ca-marche')} 
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Comment ça marche
            </button>
            <button 
              onClick={() => scrollTo('suivi')} 
              title="Suivi en temps réel"
              className="relative p-2 text-blue-600 hover:text-blue-700 bg-blue-100/60 hover:bg-blue-100 rounded-xl transition-all flex items-center justify-center group"
            >
              <Navigation className="w-4.5 h-4.5 rotate-45 text-blue-600 animate-pulse" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white animate-ping" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
              <span className="absolute opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 bg-slate-900 text-white text-[10.5px] font-bold px-2.5 py-1.5 rounded-lg -bottom-11 whitespace-nowrap shadow-lg z-50 pointer-events-none font-sans">
                🛰️ Suivi en temps réel
              </span>
            </button>
            <button 
              onClick={() => scrollTo('tarifs')} 
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Nos Tarifs
            </button>
            <button 
              onClick={() => scrollTo('temoignages')} 
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Témoignages
            </button>
            <button 
              onClick={() => scrollTo('faq')} 
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              FAQ
            </button>
            <button 
              onClick={() => scrollTo('contact')} 
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Contact
            </button>
          </nav>

          {/* Nav CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <a 
              href="https://wa.me/243860039277?text=Bonjour%20LivrExpress%20!%20Je%20souhaite%20planifier%20une%20livraison%20à%20Dakar." 
              target="_blank" 
              rel="noreferrer"
              className="px-4 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-xl transition-colors flex items-center gap-1.5 border border-green-200"
            >
              <MessageSquare className="w-4 h-4 fill-green-700" />
              WhatsApp Direct
            </a>
            <button
              onClick={() => handleOpenCheckout()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm shadow-md hover:shadow-lg hover:shadow-blue-600/10 transition-all"
            >
              Commander un livreur
            </button>
          </div>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-650 hover:text-slate-900 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-slate-50 border-b border-slate-200 overflow-hidden"
            >
              <div className="px-4 pt-4 pb-6 space-y-4">
                <button
                  onClick={() => scrollTo('comment-ca-marche')}
                  className="block w-full text-left py-2 text-base font-medium text-slate-700 hover:text-blue-600"
                >
                  Comment ça marche
                </button>
                <button
                  onClick={() => scrollTo('tarifs')}
                  className="block w-full text-left py-2 text-base font-medium text-slate-700 hover:text-blue-600"
                >
                  Nos Tarifs & Simulateur
                </button>
                <button
                  onClick={() => scrollTo('temoignages')}
                  className="block w-full text-left py-2 text-base font-medium text-slate-700 hover:text-blue-600"
                >
                  Témoignages
                </button>
                <button
                  onClick={() => scrollTo('faq')}
                  className="block w-full text-left py-2 text-base font-medium text-slate-700 hover:text-blue-600"
                >
                  FAQ
                </button>
                <button
                  onClick={() => scrollTo('contact')}
                  className="block w-full text-left py-2 text-base font-medium text-slate-700 hover:text-blue-600"
                >
                  Contact & Support
                </button>

                <div className="pt-4 border-t border-slate-250 flex flex-col gap-3">
                  <a 
                    href="https://wa.me/243860039277?text=Bonjour%20LivrExpress%20!%20Je%20souhaite%20planifier%20une%20livraison%20à%20Dakar." 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-full text-center py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4 fill-white text-green-500" />
                    Commander par WhatsApp
                  </a>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleOpenCheckout();
                    }}
                    className="w-full text-center py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm"
                  >
                    Estimer & Commander en ligne
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-50 pt-12 pb-20 lg:pt-20 lg:pb-32">
        {/* Background visual accents */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-blue-50/60 rounded-l-[120px] pointer-events-none -z-10" />
        <div className="absolute -top-10 left-10 w-48 h-48 bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Hero Left Content */}
            <div className="lg:col-span-7 space-y-8">
              
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-sm font-semibold tracking-wide">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                </span>
                📍 100% Connecté sur tout Dakar et Banlieue
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-tight">
                Dakar bouge vite, <br />
                <span className="text-blue-600 inline-block mt-1 relative">
                  vos colis aussi !
                </span>
              </h1>

              <p className="text-lg text-slate-650 max-w-2xl leading-relaxed">
                Rejoignez des milliers de particuliers et de boutiques e-commerce à Dakar qui font confiance à <strong className="text-slate-800">LivrExpress</strong> pour des livraisons rapides, sécurisées et traçables en temps réel.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => handleOpenCheckout()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl shadow-lg shadow-blue-600/15 text-center flex items-center justify-center gap-2 group transition-all"
                >
                  Expédier un colis maintenant
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => scrollTo('tarifs')}
                  className="bg-white hover:bg-slate-100 text-slate-850 font-semibold px-8 py-4 rounded-xl border border-slate-205 shadow-sm text-center flex items-center justify-center gap-2 transition-all"
                >
                  <Compass className="w-5 h-5 text-blue-500" />
                  Calculer un tarif d'expédition
                </button>
              </div>

              {/* Mini counters */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200">
                <div>
                  <span className="block text-3xl font-display font-bold text-slate-950">15 min</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Collecte moyenne</span>
                </div>
                <div>
                  <span className="block text-3xl font-display font-bold text-slate-950">99.8%</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Taux de succès</span>
                </div>
                <div>
                  <span className="block text-3xl font-display font-bold text-slate-950">15 000+</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Courses livrées</span>
                </div>
              </div>

            </div>

            {/* Hero Right Visual Interface: Live Order Tracker Panel */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900 text-white rounded-3xl shadow-2xl overflow-hidden border border-slate-800">
                
                {/* Panel Header */}
                <div className="bg-slate-800 p-4 flex items-center justify-between border-b border-slate-750">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="ml-2 font-mono text-xs text-slate-400 tracking-wider">MOCK-LIVE-GPS-TRACKER</span>
                  </div>
                  <span className="bg-blue-500/15 text-blue-400 font-mono text-[11px] px-2.5 py-1 rounded bg-slate-800/80 border border-blue-500/30">
                    ID: LX-783-DK
                  </span>
                </div>

                {/* Simulated Dakar Map Art */}
                <div className="h-44 bg-slate-950 relative overflow-hidden flex items-center justify-center">
                  
                  {/* Grid Lines Overlay */}
                  <div className="absolute inset-0 bg-[radial-gradient(#2563eb_0.8px,transparent_0.8px)] [background-size:16px_16px] opacity-15" />
                  
                  {/* Dakar Peninsule Mock outline */}
                  <svg className="absolute w-[360px] h-32 text-slate-800/40" viewBox="0 0 300 100">
                    <path d="M10,80 Q50,40 120,60 T250,20" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                    <path d="M10,80 Q50,40 120,60 T250,20" fill="none" stroke="#2563eb" strokeWidth="1" strokeDasharray="4 4" />
                  </svg>

                  {/* Nodes */}
                  <div className="absolute top-1/2 left-12 -translate-y-1/2 flex flex-col items-center">
                    <div className="w-4 h-4 rounded-full bg-slate-700 flex items-center justify-center border-2 border-slate-900">
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400 mt-1">Point E</span>
                  </div>

                  <div className="absolute top-1/3 right-16 -translate-y-1/2 flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center border-4 border-slate-900 animate-pulse">
                      <MapPin className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-[10px] font-semibold text-blue-400 mt-1">Almadies</span>
                  </div>

                  {/* Animated Runner Line */}
                  <div className="absolute w-2/3 h-0.5 bg-blue-600/30 top-[40%] left-20">
                    <motion.div 
                      animate={{ left: ['0%', '100%'] }} 
                      transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                      className="absolute w-4 h-4 rounded-full bg-blue-400 -top-1.5 flex items-center justify-center shadow-lg shadow-blue-500/50"
                    >
                      <Bike className="w-2.5 h-2.5 text-slate-950" />
                    </motion.div>
                  </div>

                  {/* Floating Notification */}
                  <div className="absolute bottom-3 left-4 bg-slate-900/95 border border-slate-850 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-lg">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[11px] font-medium text-slate-200">Suivi actif par SMS</span>
                  </div>

                </div>

                {/* Active Tracking Status Details */}
                <div className="p-6 space-y-6 bg-slate-900">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Statut actuel</h4>
                      <p className="text-lg font-bold text-slate-100 flex items-center gap-2 mt-0.5">
                        <span className="inline-block p-1 bg-blue-600 text-white rounded-md">
                          <Bike className="w-4 h-4" />
                        </span>
                        {trackingStages[trackingIndex].label}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-slate-400">MAJ {trackingStages[trackingIndex].time}</span>
                      <span className="block text-xs font-semibold text-blue-400">{trackingStages[trackingIndex].detail}</span>
                    </div>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="space-y-2">
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: `${trackingStages[trackingIndex].progress}%` }}
                        transition={{ duration: 0.8 }}
                        className="bg-gradient-to-r from-blue-500 to-sky-400 h-full rounded-full"
                      />
                    </div>
                    
                    {/* Stage titles row */}
                    <div className="grid grid-cols-4 text-[10px] uppercase font-bold tracking-wider text-slate-500 pt-1">
                      <span className={trackingIndex >= 0 ? 'text-blue-400' : ''}>Saisie</span>
                      <span className={`text-center ${trackingIndex >= 1 ? 'text-blue-400' : ''}`}>Collecte</span>
                      <span className={`text-center ${trackingIndex >= 2 ? 'text-blue-400' : ''}`}>Transit</span>
                      <span className={`text-right ${trackingIndex >= 3 ? 'text-emerald-400' : ''}`}>Livré</span>
                    </div>
                  </div>

                  {/* Live Simulation helper note */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span>🔄 Démonstration automatique</span>
                    <button 
                      onClick={() => setTrackingIndex((trackingIndex + 1) % trackingStages.length)} 
                      className="text-blue-400 hover:underline"
                    >
                      Étape suivante
                    </button>
                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION COMMENT CA MARCHE */}
      <section id="comment-ca-marche" className="py-20 lg:py-28 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-mono tracking-widest text-blue-600 font-bold">Un processus fluide</h2>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Comment fonctionne LivrExpress ?
            </p>
            <p className="text-slate-650">
              Pas de paperasse, pas d'appels interminables. Notre plateforme intuitive gère votre livraison en trois étapes rigoureuses et transparentes.
            </p>
          </div>

          {/* Steps Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {DELIVERY_STEPS.map((stepData) => {
              // Custom icon selection based on step data string
              let IconComponent = MapPin;
              if (stepData.icon === 'UserCheck') IconComponent = UserCheck;
              if (stepData.icon === 'ShieldCheck') IconComponent = ShieldCheck;

              return (
                <div
                  key={stepData.step}
                  className="bg-slate-50 hover:bg-white rounded-2xl p-8 border border-slate-100 hover:border-blue-100 p-8 shadow-sm hover:shadow-xl transition-all group relative duration-300"
                >
                  {/* Step bubble */}
                  <div className="absolute top-6 right-8 text-6xl font-display font-extrabold text-slate-200/50 group-hover:text-blue-200/30 transition-colors">
                    0{stepData.step}
                  </div>

                  <div className="space-y-6 z-10 relative">
                    
                    {/* Icon wrapper */}
                    <div className="inline-flex p-3.5 bg-blue-600/10 text-blue-600 group-hover:bg-blue-600 group-hover:text-white rounded-xl transition-colors duration-300">
                      <IconComponent className="w-6 h-6" />
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-blue-600 tracking-wider">
                        {stepData.highlightText}
                      </span>
                      <h3 className="font-display text-xl font-bold text-slate-950">
                        {stepData.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {stepData.description}
                      </p>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick CTA bottom of steps */}
          <div className="mt-12 text-center">
            <button
              onClick={() => handleOpenCheckout()}
              className="inline-flex items-center gap-2.5 text-blue-600 font-semibold hover:text-blue-700 group text-lg"
            >
              Faire un essai en direct maintenant
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </div>
      </section>

      {/* SECTION SUIVI EN TEMPS RÉEL */}
      <section id="suivi" className="py-20 lg:py-28 bg-slate-900 text-white relative overflow-hidden border-b border-slate-800">
        
        {/* Background decorative grid and blurs */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-mono uppercase tracking-widest">
              <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} /> GPS satellite actif
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight">
              Suivi Logistique en Temps Réel
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
              Saisissez un numéro de commande ou testez l'un de nos livreurs en direct pour surveiller son acheminement minute par minute dans la circulation dakaroise.
            </p>
          </div>

          {/* Quick recommendations/demo tags */}
          <div className="max-w-xl mx-auto mb-10 text-center space-y-2">
            <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">CLIQUEZ SUR UN LIEN DÉMO POUR TESTER L'INTERACTION :</span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button 
                type="button"
                onClick={() => {
                  setTrackingSearchQuery('LX-783-DK');
                  const fakeEvent = { preventDefault: () => {} } as any;
                  setTimeout(() => handleTrackingSearch(fakeEvent), 50);
                }}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  trackingSearchQuery === 'LX-783-DK' && trackingResult && trackingResult.id === 'LX-783-DK'
                    ? 'bg-blue-600 text-white border-blue-500 font-bold'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-705'
                }`}
              >
                🏍️ LX-783-DK <span className="text-[10px] opacity-80">(Mamadou - En transit)</span>
              </button>
              <button 
                type="button"
                onClick={() => {
                  setTrackingSearchQuery('LX-194-DK');
                  const fakeEvent = { preventDefault: () => {} } as any;
                  setTimeout(() => handleTrackingSearch(fakeEvent), 50);
                }}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  trackingSearchQuery === 'LX-194-DK' && trackingResult && trackingResult.id === 'LX-194-DK'
                    ? 'bg-blue-600 text-white border-blue-500 font-bold'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-705'
                }`}
              >
                🎒 LX-194-DK <span className="text-[10px] opacity-80">(Ibrahima - En collecte)</span>
              </button>
              {orderTrackingId && (
                <button 
                  type="button"
                  onClick={() => {
                    setTrackingSearchQuery(orderTrackingId);
                    const fakeEvent = { preventDefault: () => {} } as any;
                    setTimeout(() => handleTrackingSearch(fakeEvent), 50);
                  }}
                  className={`text-xs px-3 py-1.5 rounded-full border border-blue-500 transition-all ${
                    trackingSearchQuery === orderTrackingId && trackingResult && trackingResult.id === orderTrackingId
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-blue-950/40 text-blue-300 hover:bg-blue-950/80'
                  }`}
                >
                  🚀 Votre colis : {orderTrackingId}
                </button>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 max-w-6xl mx-auto items-stretch">
            
            {/* Left Column: Input and Milestones */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6 bg-slate-950/60 p-6 sm:p-8 rounded-3xl border border-slate-800 backdrop-blur-sm shadow-xl">
              
              <div className="space-y-6">
                
                {/* Search field form */}
                <form onSubmit={handleTrackingSearch} className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Recherche satellite de colis</label>
                  <div className="relative flex items-center">
                    <div className="absolute left-4 text-slate-400">
                      <Search className="w-5 h-5" />
                    </div>
                    <input 
                      type="text"
                      value={trackingSearchQuery}
                      onChange={(e) => setTrackingSearchQuery(e.target.value)}
                      placeholder="Saisissez votre code : LX-XXX-DK..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-12 pr-28 py-4 text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button 
                      type="submit"
                      disabled={isSearchingTrack}
                      className="absolute right-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shrink-0"
                    >
                      {isSearchingTrack ? "Recherche..." : "Rechercher"}
                    </button>
                  </div>
                  {trackSearchError && (
                    <p className="text-rose-450 text-xs mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {trackSearchError}
                    </p>
                  )}
                </form>

                {/* Tracking metadata if loaded */}
                {trackingResult ? (
                  <div className="space-y-5">
                    
                    {/* Header info */}
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 bg-slate-900/80 p-4 rounded-xl border border-slate-850">
                      <div>
                        <span className="text-[10px] text-slate-500 tracking-wider uppercase font-semibold block">Actuellement à</span>
                        <span className="text-xs text-white font-bold flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          {trackingResult.currentLocation}
                        </span>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-505 tracking-wider uppercase font-semibold block">Délai estimé</span>
                        <span className="text-sm text-blue-400 font-extrabold flex items-center gap-1 sm:justify-end">
                          <Clock className="w-4 h-4 shrink-0" />
                          {trackingResult.eta} restants
                        </span>
                      </div>
                    </div>

                    {/* Timeline steps */}
                    <div className="space-y-4">
                      <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold block">Historique du colis dakarois</span>
                      
                      <div className="space-y-4 pl-6 relative border-l border-slate-800">
                        {trackingResult.steps.map((step: any, index: number) => {
                          const isDone = step.status === 'valid';
                          const isActive = step.status === 'active';
                          const isPending = step.status === 'pending';

                          return (
                            <div key={index} className="relative">
                              {/* Pulse node */}
                              <div className={`absolute -left-8.5 top-1.5 w-5 h-5 rounded-full flex items-center justify-center ${
                                isDone 
                                  ? 'bg-emerald-600/25 border-2 border-emerald-500 text-emerald-400' 
                                  : isActive 
                                    ? 'bg-blue-600/35 border-2 border-blue-500 text-blue-400 animate-pulse' 
                                    : 'bg-slate-850 border border-slate-750 text-slate-600'
                              }`}>
                                {isDone ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-blue-400' : 'bg-slate-600'}`} />
                                )}
                              </div>

                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <h4 className={`text-xs font-bold leading-none ${isActive ? 'text-blue-400' : isDone ? 'text-slate-100' : 'text-slate-500'}`}>
                                    {step.label}
                                  </h4>
                                  <span className="text-[10px] text-slate-500 font-mono font-medium">{step.time}</span>
                                </div>
                                <p className={`text-[11px] ${isActive ? 'text-slate-300' : 'text-slate-450'}`}>
                                  {step.desc}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center space-y-2">
                    <Zap className="w-10 h-10 text-slate-700 animate-pulse" />
                    <p className="text-xs">Saisissez un numéro de colis pour charger les logs.</p>
                  </div>
                )}

              </div>

              {/* Agent card bottom */}
              {trackingResult && (
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-blue-500 overflow-hidden flex items-center justify-center text-xl font-bold font-display text-white shadow">
                        {trackingResult.agentName[0]}
                      </div>
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block">Livreur Désigné</span>
                      <h5 className="font-bold text-white text-xs">{trackingResult.agentName}</h5>
                      <p className="text-[10px] text-slate-500 font-mono font-semibold">{trackingResult.agentVehicle}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <a 
                      href={`https://wa.me/243860039277?text=Bonjour%20${trackingResult.agentName},%20je%20suis%20le%20destinataire%20du%20colis%20${trackingResult.id}.`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-xl transition-all"
                    >
                      <MessageSquare className="w-4 h-4 fill-current text-green-500" />
                    </a>
                    <a 
                      href="tel:+243860039277" 
                      className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-xl transition-all"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              )}

            </div>

            {/* Right Column: Dynamic Vector GPS Dakar Map */}
            <div className="lg:col-span-6 bg-slate-950 rounded-3xl p-6 border border-slate-800 flex flex-col justify-between overflow-hidden relative min-h-[400px] shadow-2xl">
              
              {/* Absolutes for futuristic radar grid */}
              <div className="absolute inset-0 bg-radial-gradient from-blue-500/5 to-transparent pointer-events-none" />
              
              {/* Header inside the Map */}
              <div className="z-10 bg-slate-900/90 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping shrink-0" />
                  <span className="font-mono text-[10px] tracking-widest text-emerald-400 font-bold uppercase">TRAJECTOIRE SATELLITE</span>
                </div>
                {trackingResult && (
                  <span className="text-[11px] font-mono text-slate-400 font-bold">
                    Colis : <strong className="text-white">{trackingResult.id}</strong>
                  </span>
                )}
              </div>

              {/* Dynamic stylized HTML canvas map of Dakar peninsula */}
              <div className="flex-1 relative my-4 rounded-2xl border border-slate-900 bg-slate-950 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:16px_16px] overflow-hidden flex items-center justify-center min-h-[280px]">
                
                {/* Coastal guidelines outline */}
                <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none stroke-blue-500" fill="none" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M5,40 C10,10 40,5 60,15 C80,25 90,50 85,75 C80,90 60,95 40,85 C20,75 5,60 5,40 Z" strokeWidth="1" strokeDasharray="3,3" />
                  <path d="M15,45 C25,25 45,20 65,30 C75,40 80,60 70,80 C60,90 40,85 25,70 C15,60 10,55 15,45 Z" strokeWidth="0.5" />
                </svg>

                {/* Ocean and Mainland simulated tags */}
                <span className="absolute top-4 left-6 text-[9px] font-bold text-slate-800 tracking-widest select-none uppercase">Océan Atlantique</span>
                <span className="absolute bottom-6 right-10 text-[9px] font-bold text-slate-800 tracking-widest select-none uppercase">Baie de Hann</span>

                {/* DAKAR NEIGHBORHOOD DOTS */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between">
                  
                  {/* Les Almadies - Top leftmost corner */}
                  <div className="absolute top-[15%] left-[15%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Almadies</span>
                  </div>

                  {/* Ngor */}
                  <div className="absolute top-[18%] left-[32%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Ngor</span>
                  </div>

                  {/* Yoff */}
                  <div className="absolute top-[20%] left-[58%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Yoff</span>
                  </div>

                  {/* Ouakam */}
                  <div className="absolute top-[42%] left-[28%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Ouakam</span>
                  </div>

                  {/* Mermoz / Sacre-Cœur */}
                  <div className="absolute top-[48%] left-[48%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Mermoz</span>
                  </div>

                  {/* Point-E / Fann */}
                  <div className="absolute top-[62%] left-[62%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Point E</span>
                  </div>

                  {/* Grand Dakar */}
                  <div className="absolute top-[45%] right-[20%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-503 uppercase tracking-tighter">Grd Dakar</span>
                  </div>

                  {/* Medina */}
                  <div className="absolute bottom-[28%] left-[72%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Médina</span>
                  </div>

                  {/* Dakar Plateau - Bottommost right */}
                  <div className="absolute bottom-[10%] right-[12%] text-center">
                    <span className="w-1.5 h-1.5 bg-slate-705 rounded-full inline-block" />
                    <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Plateau</span>
                  </div>

                </div>

                {/* ACTIVE SIMULATION TRAJECTORY PATH LINE */}
                {trackingResult && (
                  <div className="absolute inset-0 pointer-events-none">
                    
                    {/* Trajectory vector route overlay */}
                    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {trackingResult.id === 'LX-783-DK' ? (
                        /* Route 1: Plateau to Almadies */
                        <>
                          <path d="M 88,90 C 78,82 72,55 50,48 C 30,42 25,24 15,18" className="stroke-blue-500/25 fill-none" strokeWidth="2" strokeLinecap="round" />
                          <path d="M 88,90 C 78,82 72,55 50,48" className="stroke-blue-500 fill-none animate-dash" strokeWidth="2" strokeDasharray="3,6" />
                          
                          {/* Flashing GPS dot representing current position */}
                          <foreignObject x="45" y="44" width="20" height="20">
                            <div className="relative">
                              <span className="absolute inline-flex h-4 w-4 rounded-full bg-blue-400 opacity-75 animate-ping" />
                              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-blue-500 border-2 border-white flex items-center justify-center shadow">
                                <Bike className="w-2 h-2 text-white shrink-0" />
                              </span>
                            </div>
                          </foreignObject>
                        </>
                      ) : trackingResult.id === 'LX-194-DK' ? (
                        /* Route 2: Sacre-Coeur to Ngor */
                        <>
                          <path d="M 48,48 C 42,42 35,35 32,18" className="stroke-indigo-500/25 fill-none" strokeWidth="2" strokeLinecap="round" />
                          <path d="M 48,48 C 42,42 35,35" className="stroke-indigo-500 fill-none" strokeWidth="2" strokeDasharray="2,4" />
                          
                          <foreignObject x="40" y="38" width="20" height="20">
                            <div className="relative">
                              <span className="absolute inline-flex h-4 w-4 rounded-full bg-indigo-400 opacity-75 animate-ping" />
                              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-indigo-500 border-2 border-white flex items-center justify-center shadow">
                                <Bike className="w-2 h-2 text-white shrink-0" />
                              </span>
                            </div>
                          </foreignObject>
                        </>
                      ) : (
                        /* Generic Route: Medina to destination */
                        <>
                          <path d="M 72,72 C 60,65 48,45 15,18" className="stroke-blue-500/20 fill-none" strokeWidth="2" />
                          
                          <foreignObject x="56" y="54" width="20" height="20">
                            <div className="relative">
                              <span className="absolute inline-flex h-4 w-4 rounded-full bg-blue-400 opacity-75 animate-ping" />
                              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-blue-500 border-2 border-white flex items-center justify-center shadow">
                                <Bike className="w-2 h-2 text-white shrink-0" />
                              </span>
                            </div>
                          </foreignObject>
                        </>
                      )}
                    </svg>

                  </div>
                )}

              </div>

              {/* Ocean safety guarantee footer */}
              {trackingResult && (
                <div className="z-10 bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-[10px] text-slate-400 text-center">
                  🛰️ Signal GPS stabilisé. Fréquence satellite : 1.3 GHz. Actualisé il y a 8 secondes.
                </div>
              )}

            </div>

          </div>

          {/* DYNAMIC FIRESTORE ACTIVITY FEED & DATABASE AUDIT MODULE */}
          <div className="mt-16 bg-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 relative z-10 text-left">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Database className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-display font-bold text-lg text-white">Flux Logistique & Audit Firebase Firestore</h3>
                </div>
                <p className="text-xs text-slate-400">
                  Connecté en direct à votre base Firestore (`deliveries`). Les flux de livraison de Dakar y sont enregistrés avec intégrité.
                </p>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Firestore Connecté Live
                </span>

                <button
                  type="button"
                  onClick={() => setShowBlueprintPanel(!showBlueprintPanel)}
                  className="bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-slate-750 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5 text-blue-400" />
                  Structure de Table JSON
                </button>
              </div>
            </div>

            {/* Firestore Blueprint schema panel */}
            {showBlueprintPanel && (
              <div className="bg-slate-905 border border-blue-900/30 rounded-2xl p-4 sm:p-5 mb-6 space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">Schéma NoSQL de document Firestore</h4>
                    <p className="text-[11px] text-slate-400">Modèle de données provisionné de manière intègre :</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const schemaStr = `{
  "collection": "deliveries",
  "documentId": "LX-XXXX-DKR",
  "fields": {
    "id": "string",
    "sender_name": "string",
    "sender_phone": "string",
    "receiver_name": "string",
    "receiver_phone": "string",
    "package_name": "string",
    "package_type": "string",
    "source_neighborhood": "string",
    "destination_neighborhood": "string",
    "pickup_address": "string",
    "delivery_address": "string",
    "payment_method": "string",
    "cost": "number",
    "time_estimate": "string",
    "status": "string ('Collecte' | 'Transit' | 'Livré')",
    "progress": "number (0-100)",
    "agent_name": "string",
    "agent_phone": "string",
    "agent_vehicle": "string",
    "current_location": "string",
    "created_at": "Timestamp (Server Timestamp)"
  }
}`;
                      navigator.clipboard.writeText(schemaStr);
                      setCopiedBlueprint(true);
                      setTimeout(() => setCopiedBlueprint(false), 2000);
                    }}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-semibold text-[11px] px-3 py-1.5 rounded-md transition-all flex items-center gap-1 shrink-0"
                  >
                    {copiedBlueprint ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Copié !
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copier le JSON
                      </>
                    )}
                  </button>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-300 overflow-x-auto font-mono leading-relaxed max-h-48">
                  <pre>{`{
  "collection": "deliveries",
  "documentId": "LX-XXXX-DKR",
  "fields": {
    "id": "string (eg: LX-4823-DKR)",
    "sender_name": "string",
    "sender_phone": "string",
    "receiver_name": "string",
    "receiver_phone": "string",
    "package_name": "string",
    "package_type": "string",
    "source_neighborhood": "string",
    "destination_neighborhood": "string",
    "pickup_address": "string",
    "delivery_address": "string",
    "payment_method": "string",
    "cost": "number (FCFA)",
    "time_estimate": "string",
    "status": "string ('Collecte' | 'Transit' | 'Livré')",
    "progress": "number (0-100)",
    "agent_name": "string",
    "agent_phone": "string",
    "agent_vehicle": "string",
    "current_location": "string",
    "created_at": "Timestamp (Server Timestamp)"
  }
}`}</pre>
                </div>
              </div>
            )}

            {/* Recent Live Feed list */}
            <div>
              <h4 className="text-xs font-bold text-slate-450 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                Dernières requêtes dakaroises (Sélectionnez pour suivre) :
              </h4>

              {isFeedLoading ? (
                <div className="py-6 text-center space-y-2">
                  <div className="w-7 h-7 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-slate-505">Lecture active en cours...</p>
                </div>
              ) : recentFeed.length === 0 ? (
                <div className="bg-slate-900/35 border border-dashed border-slate-800 rounded-2xl py-8 text-center px-4 max-w-sm mx-auto">
                  <span className="text-2xl mb-1 block">📦</span>
                  <p className="text-xs text-slate-305 font-bold mb-1">Aucune livraison enregistrée pour le moment</p>
                  <p className="text-[11px] text-slate-500">Formulez une commande ci-dessous et validez-la pour commencer à peupler l'historique de Dakar !</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recentFeed.map((ord: any) => {
                    const isCustomTrackMatched = trackingResult && trackingResult.id === ord.id;
                    const depName = DAKAR_NEIGHBORHOODS.find(n => n.id === ord.source_neighborhood)?.name || ord.source_neighborhood;
                    const destName = DAKAR_NEIGHBORHOODS.find(n => n.id === ord.destination_neighborhood)?.name || ord.destination_neighborhood;
                    
                    return (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => {
                          setTrackingSearchQuery(ord.id);
                          scrollTo('suivi');
                          const fakeEvent = { preventDefault: () => {} } as any;
                          setTimeout(() => handleTrackingSearch(fakeEvent), 50);
                          showToast(`Suivi logistique lancé pour le colis ${ord.id} !`);
                        }}
                        className={`text-left bg-slate-900/40 hover:bg-slate-900/80 border p-4 rounded-2xl transition-all group flex flex-col justify-between h-32 ${
                          isCustomTrackMatched 
                            ? 'border-blue-500 ring-1 ring-blue-500/20 bg-blue-950/10'
                            : 'border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="w-full">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-xs text-slate-400 group-hover:text-blue-400 transition-colors font-extrabold">
                              {ord.id}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                              ord.status === 'Livré' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : ord.status === 'Transit'
                                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                  : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                            }`}>
                              {ord.status}
                            </span>
                          </div>
                          
                          <p className="text-xs font-bold text-white mb-2 truncate max-w-full">
                            {ord.package_name || 'Colis Express'}
                          </p>
                        </div>

                        <div className="border-t border-slate-900 pt-2 flex items-center justify-between text-[11px] text-slate-400 w-full">
                          <span className="truncate max-w-[130px]" title={`${depName} ➔ ${destName}`}>
                            🛣️ {depName} ➔ {destName}
                          </span>
                          <span className="text-blue-400 font-extrabold shrink-0">
                            {ord.cost} FCFA
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* SECTION TARIFS & SIMULATEUR */}
      <section id="tarifs" className="py-20 lg:py-28 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-mono tracking-widest text-blue-600 font-bold">Des tarifs clairs et justes</h2>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Choisissez la formule qui convient
            </p>
            <p className="text-slate-650">
              Pas de mauvaise surprise : nos prix sont fixes, déterminés par le type de véhicule et la distance exacte parcourue à Dakar.
            </p>
          </div>

          {/* 3 Pre-set Formules Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-20">
            {PACKAGE_TYPES.map((plan) => {
              // Custom badge for express
              const isPopular = plan.id === 'express';
              
              return (
                <div
                  key={plan.id}
                  className={`bg-white rounded-3xl p-8 border ${
                    isPopular ? 'border-2 border-blue-600 relative lg:-translate-y-2.5' : 'border-slate-150'
                  } shadow-md flex flex-col justify-between overflow-hidden`}
                >
                  {isPopular && (
                    <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                      Recommandé
                    </div>
                  )}

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
                        {plan.id === 'standard' ? 'SÉCURISÉ & ÉCONOMIQUE' : plan.id === 'express' ? 'RAPIDITÉ ABSOLUE' : 'GRAND VOLUME'}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-slate-950 flex items-center gap-2">
                        {plan.name}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed min-h-[40px]">
                        {plan.description}
                      </p>
                    </div>

                    <div className="pb-6 border-b border-slate-100">
                      <span className="text-xs text-slate-400 block font-medium">À partir de</span>
                      <span className="text-4xl font-display font-extrabold text-slate-950">
                        {plan.priceBase.toLocaleString()} <span className="text-lg font-bold text-blue-600">FCFA</span>
                      </span>
                    </div>

                    <ul className="space-y-3 pt-2">
                      <li className="flex items-center gap-2 text-sm text-slate-700">
                        <Clock className="w-4.5 h-4.5 text-blue-500 shrink-0" />
                        <span>Délai : <strong className="text-slate-900">{plan.deliveryTime}</strong></span>
                      </li>
                      <li className="flex items-center gap-2 text-sm text-slate-700">
                        <Truck className="w-4.5 h-4.5 text-blue-500 shrink-0" />
                        <span>Poids max : <strong className="text-slate-900">{plan.maxWeight}</strong></span>
                      </li>
                      {plan.features.map((feat, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                          <Check className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-4">
                    <button
                      onClick={() => handleOpenCheckout(source, destination, plan.id)}
                      className={`w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all focus:ring-2 focus:ring-offset-2 ${
                        isPopular
                          ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-600/10 focus:ring-blue-500'
                          : 'bg-slate-50 text-slate-800 hover:bg-slate-200 border border-slate-205 focus:ring-slate-300'
                      }`}
                    >
                      Sélectionner cette formule
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* INTERACTIVE PRO RATE CALCULATOR */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xl overflow-hidden max-w-5xl mx-auto">
            <div className="bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-800 text-white p-6 sm:p-10 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-blue-500/25 text-blue-200 border border-blue-400/20 text-xs font-mono uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Simulateur de Tarification Pro
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Calculatrice d'Expédition Professionnelle
              </h3>
              <p className="text-blue-100 text-xs sm:text-sm max-w-3xl leading-relaxed">
                Configurez vos options logistiques (poids, garanties, priorités) pour obtenir une facture de transport détaillée et certifiée pour vos activités e-commerce ou personnelles à Dakar.
              </p>
            </div>

            <div className="p-6 sm:p-10 grid lg:grid-cols-12 gap-8">
              
              {/* Form Selectors and Parameters */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Collecte / Livraison dropdowns */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Source */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-705 uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-rose-500 shrink-0" /> Point de départ (Collecte)
                    </label>
                    <div className="relative">
                      <select
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-850 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white appearance-none cursor-pointer font-medium"
                      >
                        {DAKAR_NEIGHBORHOODS.map(n => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Destination */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-705 uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-blue-500 shrink-0" /> Destination (Livraison)
                    </label>
                    <div className="relative">
                      <select
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-850 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white appearance-none cursor-pointer font-medium"
                      >
                        {DAKAR_NEIGHBORHOODS.map(n => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Package Type Chips Select */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-705 uppercase tracking-wider block">
                    Type de Véhicule & Formule
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {PACKAGE_TYPES.map(p => {
                      const isSelected = selectedFormat === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedFormat(p.id)}
                          className={`py-3.5 px-3 rounded-2xl text-xs font-bold border transition-all text-center flex flex-col items-center justify-center gap-1.5 ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-xl">{p.id === 'standard' ? '🛵 MOTO' : p.id === 'express' ? '⚡ EXPRESS' : '📦 CARGO'}</span>
                          <span className="text-[10px] opacity-90">{p.priceBase.toLocaleString()} FCFA base</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pro Weight Classes Select */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-705 uppercase tracking-wider block flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-slate-500" /> Poids estimé de la marchandise
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'under_2', label: '🪶 Moins de 2 kg', desc: 'Gratuit', surcharge: 0 },
                      { id: '2_10', label: '📦 2 à 10 kg', desc: '+500 FCFA', surcharge: 500 },
                      { id: '10_30', label: '🏋️ 10 à 30 kg', desc: '+1 200 FCFA', surcharge: 1200 },
                      { id: 'over_30', label: '🚚 +30 kg / Max', desc: '+2 500 FCFA', surcharge: 2500 },
                    ].map(w => {
                      const isSel = packageWeight === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setPackageWeight(w.id)}
                          className={`p-3 rounded-xl text-[11px] font-bold border transition-all flex flex-col text-left justify-between ${
                            isSel
                              ? 'bg-slate-900 text-white border-slate-900 shadow'
                              : 'bg-slate-50 text-slate-700 border-slate-150 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate">{w.label}</span>
                          <span className={`text-[9px] font-semibold mt-1 ${isSel ? 'text-blue-400' : 'text-slate-400'}`}>{w.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* E-commerce Premium Options */}
                <div className="space-y-2.5">
                  <label className="text-xs font-bold text-slate-755 uppercase tracking-wider block">
                    Services de Logistique Avancés (E-commerce & Pro)
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    
                    {/* Option Assurance */}
                    <label className="flex items-start gap-3 p-3.5 bg-slate-50/70 border border-slate-150 rounded-xl cursor-pointer hover:bg-white select-none transition-colors">
                      <input
                        type="checkbox"
                        checked={calcOptions.assurance}
                        onChange={(e) => setCalcOptions({ ...calcOptions, assurance: e.target.checked })}
                        className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                          🛡️ Assurance Perte & Casse <span className="text-[9px] text-blue-600 font-mono font-black">+600 F</span>
                        </span>
                        <p className="text-[10px] text-slate-500">Colis remboursé à 100% de la valeur déclarée.</p>
                      </div>
                    </label>

                    {/* Option Priority */}
                    <label className="flex items-start gap-3 p-3.5 bg-slate-50/70 border border-slate-150 rounded-xl cursor-pointer hover:bg-white select-none transition-colors">
                      <input
                        type="checkbox"
                        checked={calcOptions.priority}
                        onChange={(e) => setCalcOptions({ ...calcOptions, priority: e.target.checked })}
                        className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                          ⚡ Livreur Exclusif Prioritaire <span className="text-[9px] text-blue-600 font-mono font-black">+1 000 F</span>
                        </span>
                        <p className="text-[10px] text-slate-500">Aucun arrêt intermédiaire sur la route.</p>
                      </div>
                    </label>

                    {/* Option Notifications */}
                    <label className="flex items-start gap-3 p-3.5 bg-slate-50/70 border border-slate-150 rounded-xl cursor-pointer hover:bg-white select-none transition-colors">
                      <input
                        type="checkbox"
                        checked={calcOptions.notifications}
                        onChange={(e) => setCalcOptions({ ...calcOptions, notifications: e.target.checked })}
                        className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                          💬 Relais SMS & WhatsApp <span className="text-[9px] text-blue-600 font-mono font-black">+300 F</span>
                        </span>
                        <p className="text-[10px] text-slate-500">Alertes temps réel aux deux correspondants.</p>
                      </div>
                    </label>

                    {/* Option COD transfer */}
                    <label className="flex items-start gap-3 p-3.5 bg-slate-50/70 border border-slate-150 rounded-xl cursor-pointer hover:bg-white select-none transition-colors">
                      <input
                        type="checkbox"
                        checked={calcOptions.cod}
                        onChange={(e) => setCalcOptions({ ...calcOptions, cod: e.target.checked })}
                        className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                          💰 Retour de fonds sous 2h <span className="text-[9px] text-blue-600 font-mono font-black">+500 F</span>
                        </span>
                        <p className="text-[10px] text-slate-500">Pour encaissement contre-remboursement boutique.</p>
                      </div>
                    </label>

                  </div>
                </div>

                {source === destination && (
                  <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-xs text-amber-800 flex gap-2 items-center">
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Collecte et Livraison dans le même quartier. Tarif minimum local appliqué.</span>
                  </div>
                )}

              </div>

              {/* Dynamic Bill / Receipt Panel */}
              <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 sm:p-8 space-y-6 flex flex-col justify-between border border-slate-800 shadow-xl">
                
                <div className="space-y-4">
                  
                  {/* Bill header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="font-mono text-[9px] tracking-widest text-slate-400">FACTURE PROJETÉE LIVREXPRESS</span>
                    <span className="bg-blue-500/10 text-blue-400 font-mono text-[9px] px-2 py-0.5 rounded uppercase font-bold border border-blue-500/20">
                      SÉCURISÉ
                    </span>
                  </div>

                  {/* Bill items */}
                  <div className="space-y-2.5 text-xs">
                    
                    {/* Item 1: Base */}
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tarif de base ({PACKAGE_TYPES.find(p => p.id === selectedFormat)?.name})</span>
                      <span className="font-semibold">{PACKAGE_TYPES.find(p => p.id === selectedFormat)?.priceBase.toLocaleString()} FCFA</span>
                    </div>

                    {/* Item 2: distance */}
                    <div className="flex justify-between">
                      <span className="text-slate-400">Surcharge de trajet (Distance)</span>
                      <span className="font-semibold">
                        {Math.round(Math.abs((DAKAR_NEIGHBORHOODS.find(n => n.id === source)?.distanceFactor || 1) - (DAKAR_NEIGHBORHOODS.find(n => n.id === destination)?.distanceFactor || 1)) * 1200 || 600).toLocaleString()} FCFA
                      </span>
                    </div>

                    {/* Item 3: weight surcharge */}
                    {packageWeight !== 'under_2' && (
                      <div className="flex justify-between text-blue-200">
                        <span className="text-slate-400">Supplément poids ({packageWeight === '2_10' ? '2-10kg' : packageWeight === '10_30' ? '10-30kg' : '+30kg'})</span>
                        <span className="font-semibold">+{packageWeight === '2_10' ? '500' : packageWeight === '10_30' ? '1 200' : '2 500'} FCFA</span>
                      </div>
                    )}

                    {/* Item 4: options list */}
                    {(calcOptions.assurance || calcOptions.priority || calcOptions.notifications || calcOptions.cod) && (
                      <div className="pt-2 border-t border-slate-800/60 space-y-1.5 text-[11px]">
                        <span className="text-slate-500 block uppercase text-[9px] tracking-wider font-semibold">Options additionnelles :</span>
                        
                        {calcOptions.assurance && (
                          <div className="flex justify-between text-slate-350">
                            <span>• Assurance Casse/Vol (+100% remb.)</span>
                            <span>+600 FCFA</span>
                          </div>
                        )}
                        {calcOptions.priority && (
                          <div className="flex justify-between text-slate-350">
                            <span>• Speed Super-Express dakarois</span>
                            <span>+1 050 FCFA</span>
                          </div>
                        )}
                        {calcOptions.notifications && (
                          <div className="flex justify-between text-slate-350">
                            <span>• Alerte SMS & WhatsApp correspondants</span>
                            <span>+300 FCFA</span>
                          </div>
                        )}
                        {calcOptions.cod && (
                          <div className="flex justify-between text-slate-350">
                            <span>• Transfert Wave instantané de fonds</span>
                            <span>+500 FCFA</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tax note */}
                    <div className="pt-2 border-t border-slate-800 flex justify-between text-[11px] text-slate-500">
                      <span>TVA estimée (18% incluse)</span>
                      <span>{Math.round(costResult * 0.18).toLocaleString()} FCFA</span>
                    </div>

                  </div>

                </div>

                {/* Pricing result block */}
                <div className="space-y-4 pt-6 border-t border-slate-800 mt-6 md:mt-0">
                  
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase tracking-widest font-bold block text-center mb-1">
                      MONTANT TOTAL NET À PAYER
                    </span>
                    <div className="text-4xl xs:text-5xl font-display font-extrabold text-blue-400 tracking-tight text-center">
                      {costResult.toLocaleString()}
                      <span className="text-lg font-bold text-white ml-2 uppercase">FCFA</span>
                    </div>
                  </div>

                  <div className="py-2 px-3 bg-slate-800/60 rounded-xl border border-slate-750 flex items-center justify-center gap-2 max-w-xs mx-auto">
                    <Clock className="w-4 h-4 text-emerald-450 shrink-0" />
                    <span className="text-[11px] font-semibold text-slate-200">
                      Livraison estimée : <strong className="text-emerald-300 font-bold">{timeResult}</strong>
                    </span>
                  </div>

                  <button
                    onClick={() => handleOpenCheckout(source, destination, selectedFormat)}
                    className="w-full bg-blue-650 hover:bg-blue-600 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-md hover:shadow-lg focus:ring-2 focus:ring-blue-500 text-sm flex items-center justify-center gap-2 group border border-blue-500/10"
                  >
                    🚀 Commander cette course pro
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>

                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* SECTION TEMOIGNAGES */}
      <section id="temoignages" className="py-20 lg:py-28 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs uppercase font-mono tracking-widest text-blue-600 font-bold">La voix de nos clients</h2>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Ils livrent l'esprit léger avec LivrExpress
            </p>
            <p className="text-slate-650">
              Découvrez les expériences de commerçants, d'entreprises et de particuliers dakarois qui utilisent nos services au quotidien.
            </p>
          </div>

          {/* Testimonies Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="bg-slate-50/50 rounded-2xl p-8 border border-slate-150 flex flex-col justify-between hover:shadow-lg hover:border-slate-350 transition-all duration-300"
              >
                <div className="space-y-6">
                  {/* Rating stars */}
                  <div className="flex gap-1">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <p className="text-slate-700 text-sm italic leading-relaxed">
                    "{t.text}"
                  </p>
                </div>

                {/* Profile card footer */}
                <div className="pt-6 border-t border-slate-200 mt-6 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-display font-extrabold text-xs tracking-wider border relative shadow-sm shrink-0 select-none ${
                    t.id === '1' ? 'bg-gradient-to-tr from-indigo-100 to-purple-100 text-indigo-700 border-indigo-200/50' :
                    t.id === '2' ? 'bg-gradient-to-tr from-blue-100 to-cyan-100 text-blue-700 border-blue-200/50' :
                    'bg-gradient-to-tr from-emerald-100 to-teal-50 text-emerald-700 border-emerald-200/50'
                  }`}>
                    {t.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white ${
                      t.id === '1' ? 'bg-indigo-500' :
                      t.id === '2' ? 'bg-blue-500' :
                      'bg-emerald-500'
                    }`} />
                  </div>
                  <div>
                    <span className="block font-bold text-slate-950 text-sm">{t.name}</span>
                    <span className="block text-slate-500 text-xs">
                      {t.role} {t.company && <span className="text-slate-400">| {t.company}</span>}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* TRAFFIC & TRUST STATS CHART (RECHARTS) */}
          <div className="mt-16 bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden max-w-5xl mx-auto">
            <div className="p-6 sm:p-10 bg-slate-900 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-400/20 text-[10px] font-mono uppercase tracking-wider font-bold">
                  📊 Performance & Croissance Dakar
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                  Indice de Fiabilité & Volume d'Expédition
                </h3>
                <p className="text-slate-400 text-xs sm:text-xs max-w-xl leading-relaxed">
                  Consultez en direct les données consolidées de nos équipes sur le terrain à Dakar.
                </p>
              </div>

              {/* Selector buttons inside header */}
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveChartMetric('volume')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeChartMetric === 'volume'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-650/15'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  🛵 Volume d'envois
                </button>
                <button
                  type="button"
                  onClick={() => setActiveChartMetric('eta')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeChartMetric === 'eta'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-650/15'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  ⚡ Délai (Minutes)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveChartMetric('rate')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeChartMetric === 'rate'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-650/15'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  🛡️ Succès (%)
                </button>
              </div>
            </div>

            {/* Metric Display Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-slate-150 bg-slate-50/50">
              <div className="p-6 border-r border-slate-150 text-left space-y-1">
                <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Volume de pointe actuel</span>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display">
                  2 840 <span className="text-xs font-semibold text-blue-600 uppercase">colis / jour</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 font-mono">
                  ▲ +95.8% (vs 01 Juin)
                </span>
              </div>

              <div className="p-6 border-r border-slate-150 text-left space-y-1">
                <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Temps Moyen de Livraison</span>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display">
                  24 <span className="text-xs font-semibold text-blue-600 uppercase">minutes</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 font-mono">
                  ▼ -42.8% plus rapide
                </span>
              </div>

              <div className="p-6 text-left space-y-1">
                <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Taux de Remise Réussie</span>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display">
                  99.8 <span className="text-xs font-semibold text-emerald-600 uppercase">% global</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 font-mono">
                  🛡️ Assurance Standard incluse
                </span>
              </div>
            </div>

            {/* Recharts Area Container */}
            <div className="p-4 sm:p-8 bg-white h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={DAKAR_DELIVERY_STATS}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={activeChartMetric === 'eta' ? '#ec4899' : activeChartMetric === 'rate' ? '#10b981' : '#2563eb'} stopOpacity={0.25}/>
                      <stop offset="95%" stopColor={activeChartMetric === 'eta' ? '#ec4899' : activeChartMetric === 'rate' ? '#10b981' : '#2563eb'} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    tickLine={false} 
                    axisLine={false}
                    tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'medium' }} 
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false}
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    domain={activeChartMetric === 'rate' ? [95, 100.5] : ['auto', 'auto']}
                  />
                  <ChartTooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderRadius: '12px', 
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }}
                    labelStyle={{ color: '#94a3b8', fontSize: '9px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey={
                      activeChartMetric === 'volume' ? 'volume' : 
                      activeChartMetric === 'eta' ? 'eta' : 'rate'
                    } 
                    name={
                      activeChartMetric === 'volume' ? 'Volume (Colis/jour)' : 
                      activeChartMetric === 'eta' ? 'Temps (Minutes)' : 'Taux Success (%)'
                    }
                    stroke={activeChartMetric === 'eta' ? '#ec4899' : activeChartMetric === 'rate' ? '#10b981' : '#2563eb'} 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#colorMetric)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Partner support info banner */}
          <div className="mt-16 bg-blue-50/60 rounded-3xl p-6 sm:p-10 border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-8 max-w-5xl mx-auto">
            <div className="space-y-2 text-center md:text-left">
              <h4 className="font-display text-lg font-bold text-slate-950 flex items-center justify-center md:justify-start gap-2">
                📦 Vous êtes commerçant à Dakar ?
              </h4>
              <p className="text-slate-600 text-sm max-w-xl">
                Bénéficiez d'un conseiller dédié, de l'intégration de votre catalogue produits, de rapports de performance mensuels et de règlements simplifiés sous 24h.
              </p>
            </div>
            <a
              href="https://wa.me/243860039277?text=Bonjour%20LivrExpress%20,%20je%20suis%20commer%C3%A7ant%20et%20souhaite%20ouvrir%20un%20compte%20pro."
              target="_blank"
              rel="noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 px-6 rounded-xl shrink-0 transition-colors"
            >
              Créer un compte Professionnel
            </a>
          </div>

        </div>
      </section>

      {/* SECTION FAQS */}
      <section id="faq" className="py-20 lg:py-28 bg-slate-50/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          {/* Section Header */}
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-xs uppercase font-mono tracking-widest text-blue-600 font-bold">Des réponses à tout</h2>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Questions Fréquentes
            </p>
            <p className="text-slate-650">
              Tout ce que vous devez savoir sur notre service de logistique rapide à Dakar.
            </p>
          </div>

          <div className="space-y-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md">
            {FAQS.map((faq, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div
                  key={idx}
                  className="border-b border-slate-100 last:border-0 pb-4 last:pb-0"
                >
                  <button
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    className="w-full text-left py-4 flex justify-between items-center gap-4 hover:text-blue-600 transition-colors"
                  >
                    <span className="font-display font-bold text-slate-900 text-base sm:text-lg">
                      {faq.question}
                    </span>
                    <span className="p-1 bg-slate-50 text-slate-550 rounded-lg group-hover:bg-blue-50">
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="text-slate-600 text-sm sm:text-base leading-relaxed pb-4">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* CONTACTS / OUTRO SECTION */}
      <section id="contact" className="py-20 lg:py-28 bg-slate-900 text-white relative overflow-hidden">
        
        {/* Background artwork */}
        <div className="absolute inset-0 bg-[radial-gradient(#2563eb_0.6px,transparent_0.6px)] [background-size:24px_24px] opacity-10" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            
            {/* Contact Panel info */}
            <div className="space-y-8">
              
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400 block">
                  Nous sommes à vos côtés
                </span>
                <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Discutons de vos besoins de livraison à Dakar
                </h3>
                <p className="text-slate-350 text-sm sm:text-base leading-relaxed">
                  Que ce soit pour une urgence ponctuelle, le contrat d'approvisionnement de votre restaurant, ou la logistique entière de votre commerce, notre service client est joignable 7j/7.
                </p>
              </div>

              {/* Grid of details */}
              <div className="space-y-5">
                
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-slate-800 text-blue-400 rounded-xl">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase text-slate-400 tracking-wider">Téléphone & WhatsApp</span>
                    <a href="https://wa.me/243860039277" className="text-slate-100 font-bold hover:text-blue-400 text-lg sm:text-xl block" target="_blank" rel="noreferrer">
                      +243 86 003 92 77
                    </a>
                    <span className="text-xs text-slate-500">(Disponible pour appel urgent ou message direct)</span>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-slate-800 text-blue-400 rounded-xl">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase text-slate-400 tracking-wider">Courriel Direct</span>
                    <a href="mailto:contact@livrexpress.sn" className="text-slate-100 font-bold hover:text-blue-400 text-lg block">
                      contact@livrexpress.sn
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-slate-800 text-blue-400 rounded-xl">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase text-slate-400 tracking-wider">Siège Social</span>
                    <p className="text-slate-200">
                      Immeuble Horizon, Avenue Cheikh Anta Diop, Dakar, Sénégal
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-slate-800 text-blue-400 rounded-xl">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase text-slate-400 tracking-wider">Horaires de livraison</span>
                    <p className="text-slate-200">
                      Moto Standard : 8h - 19h (Lundi - Samedi) <br />
                      Express / WhatsApp : 24h / 24 et 7j / 7
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* Newsletter and quick message form */}
            <div className="bg-slate-800 p-8 rounded-3xl border border-slate-750 shadow-2xl space-y-6">
              
              <div className="space-y-1">
                <h4 className="font-display font-bold text-xl text-white">Suivez notre actualité</h4>
                <p className="text-slate-350 text-xs sm:text-sm">
                  Inscrivez-vous à notre newsletter pour recevoir nos promotions exclusives et conseils logistiques à Dakar.
                </p>
              </div>

              {/* Newsletter form */}
              {emailSubscribed ? (
                <div className="bg-blue-900/35 border border-blue-800/60 rounded-xl p-4 text-center space-y-2">
                  <Sparkles className="w-6 h-6 text-yellow-400 mx-auto animate-bounce" />
                  <p className="text-sm font-semibold text-white">Merci pour votre inscription !</p>
                  <p className="text-xs text-blue-300">Vous recevrez bientôt notre guide exclusif de tarification e-commerce.</p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (emailInput.trim()) {
                      setEmailSubscribed(true);
                      showToast('Félicitations pour votre inscription ! Sn-newsletters');
                    }
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Votre adresse courriel"
                    className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 text-white grow"
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-all"
                  >
                    S'abonner
                  </button>
                </form>
              )}

              {/* Easy Direct Contact form triggers Toast */}
              <div className="pt-6 border-t border-slate-705 space-y-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Un doute, une remarque ? Laissez votre avis :
                </h5>
                <div className="space-y-3">
                  <textarea 
                    rows={3} 
                    id="user-feedback"
                    placeholder="Votre question ou commentaire pour notre équipe..."
                    className="w-full bg-slate-900 border border-slate-750 placeholder-slate-500 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                  />
                  <button 
                    onClick={() => {
                      const txt = (document.getElementById('user-feedback') as HTMLTextAreaElement)?.value;
                      if (!txt || txt.trim() === '') {
                        showToast('Veuillez saisir votre message d\'abord.');
                      } else {
                        showToast('Message envoyé ! Notre équipe vous répondra sous quelques heures.');
                        (document.getElementById('user-feedback') as HTMLTextAreaElement).value = '';
                      }
                    }}
                    className="w-full bg-slate-700 hover:bg-slate-650 text-[11px] font-bold text-white uppercase tracking-wider py-2 rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Envoyer à LivrExpress
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-850 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-8 border-b border-slate-850">
            
            {/* Left side brand logo */}
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-bold text-lg tracking-tight text-white">
                  Livr<span className="text-blue-500">Express</span> SN
                </span>
                <span className="block text-[9px] uppercase tracking-wider text-slate-500">Logistique urbaine à Dakar</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap justify-center gap-6 text-xs font-medium">
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors">Accueil</button>
              <button onClick={() => scrollTo('comment-ca-marche')} className="hover:text-white transition-colors">Comment ça marche</button>
              <button onClick={() => scrollTo('tarifs')} className="hover:text-white transition-colors">Formules & Tarifs</button>
              <button onClick={() => scrollTo('temoignages')} className="hover:text-white transition-colors">Témoignages</button>
              <button onClick={() => scrollTo('faq')} className="hover:text-white transition-colors">Questions fréquentes</button>
            </div>

            {/* Social handles */}
            <div className="flex gap-4">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="p-2 bg-slate-900 hover:bg-blue-600 hover:text-white rounded-lg transition-all text-slate-400">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2 bg-slate-900 hover:bg-pink-600 hover:text-white rounded-lg transition-all text-slate-400">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="p-2 bg-slate-900 hover:bg-blue-700 hover:text-white rounded-lg transition-all text-slate-400">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>

          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <p>
              &copy; {new Date().getFullYear()} LivrExpress Dakar. Tous droits réservés.
            </p>
            <p className="text-slate-600 flex items-center gap-1">
              📍 Dakar Plateau, Avenue Cheikh Anta Diop, Dakar - Sénégal
            </p>
          </div>

        </div>
      </footer>

      {/* CHECKOUT WIZARD MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
            
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl overflow-hidden w-full max-w-xl shadow-2xl relative border border-slate-100"
            >
              
              {/* Close Button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Modal Header */}
              <div className="bg-slate-900 text-white p-6 pb-8 space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30 text-[10px] font-mono tracking-widest uppercase">
                  <Zap className="w-3 h-3 animate-pulse" /> Saisie Commande LivrExpress
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold">
                  {modalStep === 4 ? "Félicitations !" : "Placer un Livreur à Dakar"}
                </h3>
                {modalStep < 4 && (
                  <p className="text-xs text-slate-400">
                    Étape {modalStep} sur 3 — Simple, instantané et sécurisé.
                  </p>
                )}
              </div>

              {/* Progress Line */}
              {modalStep < 4 && (
                <div className="w-full bg-slate-200 h-1">
                  <div 
                    className="bg-blue-600 h-1 transition-all duration-300"
                    style={{ width: `${(modalStep / 3) * 100}%` }}
                  />
                </div>
              )}

              {/* Steps Body */}
              <div className="p-6">
                
                {isOrderingLoader ? (
                  /* Loading screen during simulation order creation */
                  <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg">Mise en relation en cours...</h4>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        Notre système géolocalise le livreur le plus proche disponible aux alentours de {DAKAR_NEIGHBORHOODS.find(n => n.id === orderSource)?.name}.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handlePlaceOrder}>
                    
                    {/* WIZARD STEP 1: ROUTE & CONTACT */}
                    {modalStep === 1 && (
                      <div className="space-y-4">
                        
                        {/* Quick 1-click demo filler banner to take less than a minute */}
                        <div className="bg-yellow-50/50 border border-yellow-105 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                          <span className="text-slate-700 flex items-center gap-1.5 font-semibold">
                            <Sparkles className="w-4 h-4 text-yellow-600 animate-pulse shrink-0" />
                            Pressé ? Remplissez tout instantanément en un clic :
                          </span>
                          <button
                            type="button"
                            onClick={fillDemoData}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded-lg text-[11px] shrink-0 transition-all shadow-md shadow-blue-500/10 hover:scale-[1.01]"
                          >
                            ⚡ Remplissage Express (1-Clic)
                          </button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4 pt-1">
                          {/* Point de départ */}
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-705 tracking-wider">
                              Arrondissement de Départ
                            </label>
                            <select
                              value={orderSource}
                              onChange={(e) => setOrderSource(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              {DAKAR_NEIGHBORHOODS.map(n => (
                                <option key={n.id} value={n.id}>{n.name}</option>
                              ))}
                            </select>
                          </div>

                          {/* Point d'arrivée */}
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-700 tracking-wider">
                              Arrondissement d'Arrivée
                            </label>
                            <select
                              value={orderDestination}
                              onChange={(e) => setOrderDestination(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              {DAKAR_NEIGHBORHOODS.map(n => (
                                <option key={n.id} value={n.id}>{n.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Precise Addresses */}
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-705">
                              Adresse précise de récupération *
                            </label>
                            <input
                              type="text"
                              required
                              value={pickupAddress}
                              onChange={(e) => setPickupAddress(e.target.value)}
                              placeholder="Ex: Rue 10 x Blaise Diagne, Médina"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-705">
                              Adresse précise de livraison *
                            </label>
                            <input
                              type="text"
                              required
                              value={deliveryAddress}
                              onChange={(e) => setDeliveryAddress(e.target.value)}
                              placeholder="Ex: Villa 45 près de la Mosquée, Mamelles"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </div>
                        </div>

                        {/* Contacts Expéditeur */}
                        <div className="bg-slate-50 p-4 rounded-2xl space-y-3 border border-slate-100">
                          <span className="text-[10px] font-bold text-blue-600 block tracking-widest uppercase">
                            Informations Expéditeur
                          </span>
                          <div className="grid sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              required
                              value={senderName}
                              onChange={(e) => setSenderName(e.target.value)}
                              placeholder="Nom expéditeur"
                              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                            <div className="relative">
                              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">
                                +221
                              </span>
                              <input
                                type="tel"
                                required
                                value={senderPhone}
                                onChange={(e) => setSenderPhone(e.target.value)}
                                placeholder="77 456 78 90"
                                className="w-full bg-white border border-slate-200 rounded-lg pl-12 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Modal buttons */}
                        <div className="pt-4 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              if (!pickupAddress || !deliveryAddress || !senderName || !senderPhone) {
                                showToast('Veuillez renseigner tous les champs obligatoires.');
                              } else {
                                setModalStep(2);
                              }
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm flex items-center gap-1.5 transition-all"
                          >
                            Suivant (Détails Colis)
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>

                      </div>
                    )}

                    {/* WIZARD STEP 2: PACKAGE DETAILS & OFFER */}
                    {modalStep === 2 && (
                      <div className="space-y-5">
                        
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-700 tracking-wider block">
                            Formule d'expédition
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {PACKAGE_TYPES.map(p => {
                              const isSel = orderPackageType === p.id;
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => setOrderPackageType(p.id)}
                                  className={`py-3 px-2 rounded-xl text-xs font-bold border flex flex-col items-center justify-center gap-1 ${
                                    isSel
                                      ? 'bg-blue-600 text-white border-blue-600'
                                      : 'bg-slate-50 text-slate-705 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  <span>{p.id === 'standard' ? '🛵 MOTO' : p.id === 'express' ? '⚡ EXPRESS' : '📦 CARGO'}</span>
                                  <span className="text-[10px] opacity-80">{p.priceBase} FCFA</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Package description & receiver */}
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-705">
                              Description du colis *
                            </label>
                            <input
                              type="text"
                              required
                              value={packageName}
                              onChange={(e) => setPackageName(e.target.value)}
                              placeholder="Ex: Clavier d'ordi, Sac de vêtements, Plat de thiéboudienne..."
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </div>

                          {/* Recipient info */}
                          <div className="bg-slate-50 p-4 rounded-2xl space-y-3 border border-slate-100">
                            <span className="text-[10px] font-bold text-blue-600 block tracking-widest uppercase">
                              Informations Destinataire
                            </span>
                            <div className="grid sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                required
                                value={receiverName}
                                onChange={(e) => setReceiverName(e.target.value)}
                                placeholder="Nom destinataire"
                                className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">
                                  +221
                                </span>
                                <input
                                  type="tel"
                                  required
                                  value={receiverPhone}
                                  onChange={(e) => setReceiverPhone(e.target.value)}
                                  placeholder="76 111 22 33"
                                  className="w-full bg-white border border-slate-200 rounded-lg pl-12 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Navigation actions */}
                        <div className="pt-4 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setModalStep(1)}
                            className="bg-slate-105 hover:bg-slate-200 text-slate-800 font-semibold px-4 py-2.5 rounded-xl text-sm"
                          >
                            Retour
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => {
                              if (!packageName || !receiverName || !receiverPhone) {
                                showToast('Veuillez renseigner le contenu et le destinataire.');
                              } else {
                                setModalStep(3);
                              }
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm flex items-center gap-1.5"
                          >
                            Suivant (Paiement & Validation)
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>

                      </div>
                    )}

                    {/* WIZARD STEP 3: RECAP & PAYMENT CHOICE */}
                    {modalStep === 3 && (
                      <div className="space-y-6">
                        
                        {/* Selected path summary */}
                        <div className="bg-slate-50 p-4 rounded-2xl space-y-3.5 border border-slate-150 text-xs text-slate-700">
                          <div className="flex justify-between pb-2 border-b border-slate-200">
                            <span className="font-bold text-slate-900 block">RÉCAPITULATIF DE L'ENVOI</span>
                            <span className="text-blue-600 font-bold uppercase">
                              {PACKAGE_TYPES.find(p => p.id === orderPackageType)?.name.split(' ')[0]}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-slate-400 block font-semibold">Collecte :</span>
                              <p className="font-bold text-slate-800">{DAKAR_NEIGHBORHOODS.find(n => n.id === orderSource)?.name}</p>
                              <p className="text-slate-500">{pickupAddress}</p>
                            </div>
                            <div>
                              <span className="text-slate-400 block font-semibold">Remise :</span>
                              <p className="font-bold text-slate-800">{DAKAR_NEIGHBORHOODS.find(n => n.id === orderDestination)?.name}</p>
                              <p className="text-slate-500">{deliveryAddress}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-150">
                            <div>
                              <span className="text-slate-400 block font-semibold">Contacts :</span>
                              <p className="text-slate-800">Exp: <strong className="font-medium">{senderName} ({senderPhone})</strong></p>
                              <p className="text-slate-800">Dest: <strong className="font-medium">{receiverName} ({receiverPhone})</strong></p>
                            </div>
                            <div>
                              <span className="text-slate-400 block font-semibold">Détail Colis :</span>
                              <p className="text-slate-800 font-bold truncate max-w-[180px]">{packageName}</p>
                            </div>
                          </div>
                        </div>

                        {/* Payment choice */}
                        <div className="space-y-2.5">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                            Méthode de Paiement
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { id: 'cash', label: '💵 Espèces', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                              { id: 'wave', label: '🌊 Wave', color: 'bg-sky-50 text-sky-800 border-sky-200' },
                              { id: 'om', label: '🍊 Orange Money', color: 'bg-amber-50 text-amber-800 border-amber-200' }
                            ].map(item => {
                              const isSelected = paymentMethod === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => setPaymentMethod(item.id)}
                                  className={`py-3.5 px-1 rounded-xl text-xs font-bold border transition-all text-center flex items-center justify-center ${
                                    isSelected
                                      ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
                                      : `${item.color} hover:brightness-95`
                                  }`}
                                >
                                  {item.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Big Pricing Alert */}
                        <div className="bg-slate-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-inner">
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Total Net à payer</span>
                            <span className="block text-2xl font-display font-extrabold text-blue-400">
                              {costResult.toLocaleString()} FCFA
                            </span>
                          </div>
                          <span className="bg-emerald-500/10 text-emerald-400 font-mono text-[11px] px-3 py-1.5 rounded-lg border border-emerald-500/30 font-bold flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            {timeResult}
                          </span>
                        </div>

                        {/* Final Actions */}
                        <div className="pt-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setModalStep(2)}
                            className="bg-slate-105 hover:bg-slate-200 text-slate-800 font-semibold px-4 py-2.5 rounded-xl text-sm"
                          >
                            Retour
                          </button>
                          
                          <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl text-sm shadow-md hover:shadow-lg hover:shadow-blue-600/10 flex items-center gap-2"
                          >
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                            Confirmer & Envoyer le coursier
                          </button>
                        </div>

                      </div>
                    )}

                    {/* WIZARD STEP 4: ORDER SUCCESS & SIMULATED TRACK TIMELINE */}
                    {modalStep === 4 && (
                      <div className="space-y-6 text-center">
                        
                        <div className="w-16 h-16 rounded-full bg-emerald-100 border-4 border-emerald-400/30 text-emerald-600 flex items-center justify-center mx-auto text-3xl animate-bounce">
                          ✓
                        </div>

                        <div className="space-y-1">
                          <h4 className="font-display font-black text-slate-950 text-2xl">Livreur Commandé avec Succès !</h4>
                          <p className="text-sm text-slate-600 max-w-sm mx-auto">
                            Votre réservation est enregistrée. Le coursier prend actuellement en charge vos instructions de livraison.
                          </p>
                        </div>

                        {/* Virtual receipt tracker */}
                        <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-750 text-xs text-left space-y-4">
                          
                          <div className="flex items-center justify-between border-b border-slate-750 pb-3">
                            <div>
                              <span className="text-slate-400 uppercase text-[10px] block">N° DE SUIVI GPS</span>
                              <span className="font-mono text-sm tracking-wider text-blue-400 font-bold">{orderTrackingId}</span>
                            </div>
                            <span className="bg-emerald-500/10 text-emerald-400 font-mono text-[11px] px-2.5 py-1 rounded border border-emerald-500/25 uppercase font-bold">
                              Collecte en cours
                            </span>
                          </div>

                          {/* Steps timeline decoration */}
                          <div className="space-y-3">
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Historique d'acheminement</span>
                            
                            <div className="space-y-2.5 pl-4 relative border-l border-slate-750">
                              <div className="relative">
                                <div className="absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500" />
                                <p className="font-bold text-slate-200 text-xs">Commande validée à Dakar</p>
                                <p className="text-slate-450 text-[10px] font-medium">Livreur attribué : Ibrahima Diallo (Moto #74)</p>
                              </div>
                              <div className="relative text-slate-500">
                                <div className="absolute -left-5 top-1.5 w-2 h-2 rounded-full bg-slate-700" />
                                <p className="font-semibold text-slate-450 text-xs">En route vers point de collecte ({DAKAR_NEIGHBORHOODS.find(n => n.id === orderSource)?.name})</p>
                                <span className="text-[9px]">Délai estimé de rendez-vous : 10 minutes</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-1.5 border-t border-slate-755 text-center text-[10px] text-slate-500">
                            Un lien de suivi cartographique interactif a été simulé à votre numéro {senderPhone}.
                          </div>

                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                          <a
                            href={`https://wa.me/243860039277?text=Bonjour%20LivrExpress%20!%20Je%20viens%20de%20valider%20la%20commande%20${orderTrackingId}%20de%20${DAKAR_NEIGHBORHOODS.find(n => n.id === orderSource)?.name}%20%C3%A0%20${DAKAR_NEIGHBORHOODS.find(n => n.id === orderDestination)?.name}.%20Merci%20!`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs flex items-center justify-center gap-1.5"
                          >
                            <MessageSquare className="w-4 h-4 fill-white text-green-600" />
                            Partager sur WhatsApp
                          </a>
                          
                          <button
                            type="button"
                            onClick={() => {
                              setIsModalOpen(false);
                              setModalStep(1);
                              setPickupAddress('');
                              setDeliveryAddress('');
                              setSenderName('');
                              setSenderPhone('');
                              setReceiverName('');
                              setReceiverPhone('');
                              setPackageName('');
                            }}
                            className="bg-slate-105 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-5 rounded-xl text-xs"
                          >
                            Terminer & Fermer
                          </button>
                        </div>

                      </div>
                    )}

                  </form>
                )}

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
