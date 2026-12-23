import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { FiInstagram } from 'react-icons/fi';
import siteConfig from '../data/siteConfig';

const Instagram = ({ posts }) => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section className="section-padding bg-white">
      <div ref={sectionRef} className="container-padding max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <span className="text-label">Instagram</span>
          <h2 className="heading-section mt-4">
            Follow My <span className="text-gradient">Journey</span>
          </h2>
          <div className="gold-divider mt-6" />
          <p className="text-body mt-6">
            {siteConfig.contact.instagramHandle}
          </p>
        </motion.div>

        {/* Instagram Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {posts.map((post, index) => (
            <motion.a
              key={post.id}
              href={post.link || siteConfig.contact.instagram}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: Math.min(index, 5) * 0.1 }}
              className="group relative overflow-hidden rounded-lg aspect-square hover-lift"
            >
              <img
                src={post.image}
                alt={post.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-maroon-600/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="text-center">
                  <FiInstagram className="text-white text-3xl mb-2 mx-auto" />
                  <span className="text-white text-sm">{post.title}</span>
                </div>
              </div>
            </motion.a>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="text-center mt-10"
        >
          <a
            href={siteConfig.contact.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-3"
          >
            <FiInstagram />
            Follow on Instagram
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default Instagram;
