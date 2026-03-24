
import React from 'react'
const CategoryCard = ({ name, image, isSelected, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`flex-shrink-0 w-28 sm:w-32 cursor-pointer transition-all duration-200 transform hover:scale-105 ${
        isSelected ? 'opacity-300' : 'opacity-140 hover:opacity-100'
      }`}
    >
      <div className={`rounded-lg overflow-hidden border-2 transition-all duration-200 ${
        isSelected ? 'border-[#ff4d2d] shadow-lg shadow-[#ff4d2d]/30' : 'border-gray-200'
      }`}>
        <img 
          src={image} 
          alt={name} 
          className="w-full h-28 sm:h-32 object-cover"
        />
      </div>
      <p className={`text-center text-sm mt-2 font-medium transition-colors duration-200 ${
        isSelected ? 'text-[#ff4d2d]' : 'text-gray-600'
      }`}>
        {name}
      </p>
    </div>
  )
}

export default CategoryCard