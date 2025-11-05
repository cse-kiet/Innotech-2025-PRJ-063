// src/components/AreaDetailsPanel.jsx
import { motion } from 'framer-motion';
import { FaShieldAlt, FaHospital, FaGraduationCap, FaLightbulb, FaRoad, FaClock } from 'react-icons/fa';

function AreaDetailsPanel({ safety, areaDetails, onClose }) {
  if (!safety || !areaDetails) return null;

  const { summary, overall, min, max } = safety;
  const { pois, roadData } = areaDetails;

  // Safety color
  const getSafetyColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSafetyBg = (score) => {
    if (score >= 80) return 'bg-green-500/20 border-green-500/30';
    if (score >= 60) return 'bg-yellow-500/20 border-yellow-500/30';
    return 'bg-red-500/20 border-red-500/30';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className="fixed right-4 top-20 w-96 max-h-[calc(100vh-120px)] overflow-y-auto glass-dark p-6 rounded-2xl shadow-2xl z-[1000]"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <h3 className="text-2xl font-bold text-white flex items-center gap-2">
          <FaShieldAlt className="text-purple-500" />
          Route Safety
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition"
        >
          ✕
        </button>
      </div>

      {/* Overall Score */}
      <div className={`p-6 rounded-xl border-2 mb-6 ${getSafetyBg(overall)}`}>
        <div className="text-center">
          <div className={`text-6xl font-bold ${getSafetyColor(overall)} mb-2`}>
            {overall}
          </div>
          <div className="text-sm text-gray-300">Safety Score</div>
          <div className="text-xs text-gray-400 mt-1">
            Range: {min} - {max}
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="text-lg font-semibold text-white mb-2">
            {summary.rating} Safety
          </div>
          <div className="flex gap-2 text-xs">
            <span className="px-2 py-1 bg-purple-500/30 rounded text-purple-200">
              {summary.bestTime}
            </span>
          </div>
        </div>
      </div>

      {/* POI Counts */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white/5 p-4 rounded-xl">
          <FaShieldAlt className="text-blue-400 text-2xl mb-2" />
          <div className="text-2xl font-bold text-white">{pois.police.length}</div>
          <div className="text-xs text-gray-400">Police Stations</div>
        </div>

        <div className="bg-white/5 p-4 rounded-xl">
          <FaHospital className="text-red-400 text-2xl mb-2" />
          <div className="text-2xl font-bold text-white">{pois.hospitals.length}</div>
          <div className="text-xs text-gray-400">Hospitals</div>
        </div>

        <div className="bg-white/5 p-4 rounded-xl">
          <FaGraduationCap className="text-yellow-400 text-2xl mb-2" />
          <div className="text-2xl font-bold text-white">{pois.education.length}</div>
          <div className="text-xs text-gray-400">Schools/Colleges</div>
        </div>

        <div className="bg-white/5 p-4 rounded-xl">
          <FaLightbulb className="text-purple-400 text-2xl mb-2" />
          <div className="text-2xl font-bold text-white">{summary.litRoadsPercent}%</div>
          <div className="text-xs text-gray-400">Lit Roads</div>
        </div>
      </div>

      {/* Road Info */}
      <div className="bg-white/5 p-4 rounded-xl mb-6">
        <div className="flex items-center gap-2 mb-3">
          <FaRoad className="text-gray-400" />
          <span className="text-sm font-semibold text-white">Road Quality</span>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-400">Total Roads:</span>
            <span className="text-white font-semibold">{roadData.stats.total}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Well-Lit:</span>
            <span className="text-white font-semibold">{roadData.stats.lit}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Paved:</span>
            <span className="text-white font-semibold">{roadData.stats.paved}</span>
          </div>
        </div>
      </div>

      {/* Safety Tips */}
      <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-xl">
        <div className="flex items-center gap-2 mb-3">
          <FaClock className="text-purple-400" />
          <span className="text-sm font-semibold text-white">Safety Tips</span>
        </div>
        <ul className="space-y-2 text-xs text-gray-300">
          {summary.tips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-0.5">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Attribution */}
      <div className="mt-6 pt-4 border-t border-white/10 text-xs text-gray-500 text-center">
        Data: © OpenStreetMap contributors<br />
        Routing: OSRM
      </div>
    </motion.div>
  );
}

export default AreaDetailsPanel;
