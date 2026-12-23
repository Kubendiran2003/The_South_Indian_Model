import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { FiPlay } from 'react-icons/fi';
import videoData from '../data/videoData';

const Reels = ({ onPlay, uploads }) => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true });

  return (
    <section id="reels" className="section-padding bg-ivory-100 relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />

      <div ref={sectionRef} className="container-padding max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-label">Reels & Videos</span>
          <h2 className="heading-section mt-4">
            Behind The <span className="text-gradient">Scenes</span>
          </h2>
          <div className="gold-divider mt-6" />
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {[...uploads, ...videoData].map(video => (
            <button key={video.id} onClick={() => onPlay(video)}
              className="group relative rounded-lg overflow-hidden aspect-[3/4] text-left text-white">
              <img src={video.thumbnail} loading="lazy" alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 flex items-center justify-center">
                <FiPlay size={58} className="rounded-full border p-4" fill="currentColor" />
              </span>
              <span className="absolute inset-x-5 bottom-6">
                <span className="block text-sm">{video.duration}</span>
                <span className="font-display text-2xl">{video.title}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Reels;
