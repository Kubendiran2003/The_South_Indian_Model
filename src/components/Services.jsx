import { services } from '../data/studio'
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { 
  FiHeart, 
  FiLayers, 
  FiAward, 
  FiCamera, 
  FiUsers, 
  FiCalendar, 
  FiTrendingUp, 
  FiBriefcase 
} from 'react-icons/fi';
import servicesData from '../data/servicesData';

const iconMap = {
  FiHeart: FiHeart,
  FiLayers: FiLayers,
  FiAward: FiAward,
  FiCamera: FiCamera,
  FiUsers: FiUsers,
  FiCalendar: FiCalendar,
  FiTrendingUp: FiTrendingUp,
  FiBriefcase: FiBriefcase
};

const ServiceCard = ({ service, index, listInView, onSelect }) => {
  const IconComponent = iconMap[service.icon] || FiBriefcase;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={listInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group relative overflow-hidden glass-card p-8 h-full hover-lift border border-white/20 flex flex-col justify-between"
    >
      {/* Gold Accent top border */}
      <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-gold-400 to-gold-300 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

      <div className="flex flex-col h-full z-10 relative">
        {/* Icon */}
        <div className="w-14 h-14 rounded-full bg-gold-400/10 flex items-center justify-center mb-6 group-hover:bg-gold-400/20 transition-all duration-300 group-hover:scale-115">
          <IconComponent className="text-gold-500 text-2xl transition-transform duration-300 group-hover:rotate-6" />
        </div>

        {/* Title */}
        <h3 className="font-display text-xl text-maroon-600 mb-3 group-hover:text-gold-500 transition-colors duration-300">
          {service.title}
        </h3>

        {/* Description */}
        <p className="text-maroon-500 text-sm leading-relaxed flex-grow">
          {service.description}
        </p>

        {/* CTA */}
        <div className="mt-6 pt-4 border-t border-ivory-300/60">
          <a href="#booking" onClick={() => onSelect(services[index])}
            className="text-sm font-semibold text-gold-500 hover:text-gold-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            Inquire Now &rarr;
          </a>
        </div>
      </div>
    </motion.div>
  );
};

const Services = ({ onSelect }) => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section id="services" className="section-padding bg-white relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />

      <div ref={sectionRef} className="container-padding max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-label">Services</span>
          <h2 className="heading-section mt-4">
            What I <span className="text-gradient">Offer</span>
          </h2>
          <div className="gold-divider mt-6" />
          <p className="text-body max-w-2xl mx-auto mt-6">
            Professional modeling services tailored to showcase the beauty of South Indian fashion and traditional elegance.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {servicesData.map((service, index) => (
            <ServiceCard onSelect={onSelect} key={service.id} service={service} index={index} listInView={isInView} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
