import { motion } from 'framer-motion'

function ImageSpamLayer({ images }) {
  return (
    <div className="image-spam-container" aria-hidden="true">
      {images.map(img => (
        <motion.img
          key={img.id}
          src="./images/sus_gay.jpeg"
          alt=""
          className="spam-image"
          style={{
            left: `${img.left}%`,
            top: `${img.top}%`,
            width: `${img.width}px`,
            '--rotate': `${img.rotate}deg`,
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.9 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

export default ImageSpamLayer
