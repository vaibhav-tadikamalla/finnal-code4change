'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  MapPin,
  AlertTriangle,
  Lightbulb,
  Eye,
  Users,
  Send,
  Loader2,
  CheckCircle,
} from 'lucide-react';
import { Incident, IncidentType, IncidentSeverity, Coordinates } from '@/types';
import { reportIncident } from '@/lib/supabase';

interface IncidentReporterProps {
  onClose: () => void;
  onReport: (incident: Incident) => void;
}

const INCIDENT_TYPES: { type: IncidentType; label: string; icon: any; color: string }[] = [
  { type: 'harassment', label: 'Harassment', icon: AlertTriangle, color: '#ef4444' },
  { type: 'poor_lighting', label: 'Poor Lighting', icon: Lightbulb, color: '#f59e0b' },
  { type: 'broken_streetlight', label: 'Broken Streetlight', icon: Lightbulb, color: '#f97316' },
  { type: 'unsafe_area', label: 'Unsafe Area', icon: Eye, color: '#ef4444' },
  { type: 'isolated_area', label: 'Isolated Area', icon: Users, color: '#a855f7' },
  { type: 'other', label: 'Other Issue', icon: AlertTriangle, color: '#6b7280' },
];

const SEVERITY_OPTIONS: { value: IncidentSeverity; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#ef4444' },
];

export default function IncidentReporter({ onClose, onReport }: IncidentReporterProps) {
  const [step, setStep] = useState<'type' | 'details' | 'location' | 'success'>('type');
  const [selectedType, setSelectedType] = useState<IncidentType | null>(null);
  const [severity, setSeverity] = useState<IncidentSeverity>('medium');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported');
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGettingLocation(false);
      },
      (error) => {
        console.error('Location error:', error);
        alert('Unable to get location. Please try again.');
        setGettingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  }, []);

  const handleSubmit = async () => {
    if (!selectedType || !location) return;

    setIsSubmitting(true);
    try {
      const data = await reportIncident({
        type: selectedType,
        severity,
        lat: location.lat,
        lng: location.lng,
        description: description || 'No description provided',
      });

      const incident: Incident = {
        id: data.id,
        type: selectedType,
        severity,
        location,
        description: description || 'No description provided',
        reported_at: new Date().toISOString(),
        verified_count: 0,
        is_active: true,
      };

      onReport(incident);
      setStep('success');
    } catch (error) {
      console.error('Failed to submit report:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-dark-800 rounded-2xl border border-white/10 w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Report Unsafe Area
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          {step === 'type' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <p className="text-sm text-gray-400">What type of issue are you reporting?</p>

              <div className="grid grid-cols-2 gap-3">
                {INCIDENT_TYPES.map((item) => (
                  <button
                    key={item.type}
                    onClick={() => {
                      setSelectedType(item.type);
                      setStep('details');
                    }}
                    className={`p-4 rounded-xl border text-left transition-all hover:scale-[1.02]
                      ${
                        selectedType === item.type
                          ? 'border-primary-500 bg-primary-500/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                  >
                    <item.icon className="w-6 h-6 mb-2" style={{ color: item.color }} />
                    <span className="text-sm font-medium text-white">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'details' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <button
                onClick={() => setStep('type')}
                className="text-sm text-gray-400 hover:text-white"
              >
                ← Back
              </button>

              <div>
                <label className="text-sm font-medium text-gray-300 block mb-2">
                  Severity Level
                </label>
                <div className="flex gap-2">
                  {SEVERITY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setSeverity(option.value)}
                      className={`flex-1 py-2 px-4 rounded-lg border text-sm font-medium transition-all
                        ${
                          severity === option.value
                            ? 'border-primary-500 bg-primary-500/10 text-white'
                            : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                        }`}
                    >
                      <span
                        className="inline-block w-2 h-2 rounded-full mr-2"
                        style={{ backgroundColor: option.color }}
                      />
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-300 block mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue..."
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3
                             text-white placeholder-gray-500 focus:border-primary-500 
                             focus:ring-2 focus:ring-primary-500/20 resize-none"
                />
              </div>

              <button
                onClick={() => setStep('location')}
                className="w-full py-3 bg-primary-500 text-dark-900 rounded-lg font-medium
                           hover:bg-primary-400 transition-colors"
              >
                Next: Set Location
              </button>
            </motion.div>
          )}

          {step === 'location' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <button
                onClick={() => setStep('details')}
                className="text-sm text-gray-400 hover:text-white"
              >
                ← Back
              </button>

              <div className="text-center py-6">
                <MapPin className="w-12 h-12 text-primary-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">
                  Set Incident Location
                </h3>
                <p className="text-sm text-gray-400 mb-6">
                  Use your current location or enter coordinates manually
                </p>

                {location ? (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
                    <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
                    <p className="text-sm text-green-400">Location set!</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={getCurrentLocation}
                    disabled={gettingLocation}
                    className="w-full py-3 bg-white/10 border border-white/20 text-white 
                               rounded-lg font-medium hover:bg-white/20 transition-colors
                               flex items-center justify-center gap-2"
                  >
                    {gettingLocation ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Getting Location...
                      </>
                    ) : (
                      <>
                        <MapPin className="w-5 h-5" />
                        Use Current Location
                      </>
                    )}
                  </button>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={!location || isSubmitting}
                className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2
                  ${
                    location && !isSubmitting
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Report
                  </>
                )}
              </button>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Thank You!</h3>
              <p className="text-gray-400 mb-6">
                Your report helps keep others safe. Other users can verify this report.
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-primary-500 text-dark-900 rounded-lg font-medium
                           hover:bg-primary-400 transition-colors"
              >
                Done
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
