import React, { useState } from 'react';
import { FaMinus, FaPlus, FaRegTrashAlt, FaShoppingCart, FaCalendarAlt } from "react-icons/fa";
import { useDispatch } from 'react-redux';
import { updateQuantity, updateRentType, removeFromCart } from '../redux/userSlice';

const CartItemCard = ({ data }) => {
    const dispatch = useDispatch();
    
    const rentTypes = [
        { value: 'buy', label: 'Buy Now', icon: <FaShoppingCart size={12} />, price: data.sellPrice },
        { value: 'rentPerDay', label: 'Rent Per Day', icon: <FaCalendarAlt size={12} />, price: data.rentPricePerDay },
        { value: 'rentPerWeek', label: 'Rent Per Week', icon: <FaCalendarAlt size={12} />, price: data.rentPricePerWeek },
        { value: 'rentPerMonth', label: 'Rent Per Month', icon: <FaCalendarAlt size={12} />, price: data.rentPricePerMonth }
    ];

    const [selectedRentType, setSelectedRentType] = useState(data.rentType || 'buy');
    const [showOptions, setShowOptions] = useState(false);

    const getPrice = () => {
        const type = rentTypes.find(t => t.value === selectedRentType);
        return type?.price || data.sellPrice;
    };

    const currentPrice = getPrice();
    const totalPrice = currentPrice * data.quantity;

    const handleRentTypeChange = (type) => {
        setSelectedRentType(type);
        setShowOptions(false);
        dispatch(updateRentType({ id: data.id, rentType: type }));
    };

    const handleIncrease = () => {
        dispatch(updateQuantity({ id: data.id, quantity: data.quantity + 1 }));
    };

    const handleDecrease = () => {
        if (data.quantity > 1) {
            dispatch(updateQuantity({ id: data.id, quantity: data.quantity - 1 }));
        }
    };

    const handleRemove = () => {
        dispatch(removeFromCart(data.id));
    };

    const getPriceLabel = () => {
        switch(selectedRentType) {
            case 'buy':
                return 'Buy Price';
            case 'rentPerDay':
                return 'Per Day';
            case 'rentPerWeek':
                return 'Per Week';
            case 'rentPerMonth':
                return 'Per Month';
            default:
                return 'Price';
        }
    };

    const isRentAvailable = (type) => {
        switch(type) {
            case 'rentPerDay':
                return data.rentPricePerDay && data.rentPricePerDay > 0;
            case 'rentPerWeek':
                return data.rentPricePerWeek && data.rentPricePerWeek > 0;
            case 'rentPerMonth':
                return data.rentPricePerMonth && data.rentPricePerMonth > 0;
            default:
                return true;
        }
    };

    const selectedType = rentTypes.find(t => t.value === selectedRentType);

    return (
        <div className='bg-white p-4 rounded-xl shadow border hover:shadow-lg transition-all duration-300'>
            <div className='flex flex-col sm:flex-row gap-4'>
                {/* Product Image */}
                <div className='w-full sm:w-24 h-24 flex-shrink-0'>
                    <img 
                        src={data.image} 
                        alt={data.name} 
                        className='w-full h-full object-cover rounded-lg border'
                    />
                </div>

                {/* Product Details */}
                <div className='flex-1'>
                    <h1 className='font-semibold text-gray-800 text-lg'>{data.name}</h1>
                    <p className='text-sm text-gray-500 mt-1'>{data.description?.slice(0, 60)}...</p>
                    
                    {/* Rent or Buy Options*/}
                    <div className='mt-3 relative'>
                        <button
                            onClick={() => setShowOptions(!showOptions)}
                            className='flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition w-full sm:w-auto'
                        >
                            {selectedType?.icon}
                            <span className="flex-1 text-left">
                                {selectedType?.label}
                            </span>
                            <svg className={`w-4 h-4 transition-transform ${showOptions ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {showOptions && (
                            <div className='absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg z-10 min-w-[200px] max-h-48 overflow-y-auto'>
                                {rentTypes.map((type) => {
                                    const isAvailable = isRentAvailable(type.value);
                                    return (
                                        <button
                                            key={type.value}
                                            onClick={() => isAvailable && handleRentTypeChange(type.value)}
                                            disabled={!isAvailable}
                                            className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 ${
                                                selectedRentType === type.value 
                                                    ? 'bg-[#ff4d2d] text-white' 
                                                    : isAvailable 
                                                        ? 'hover:bg-gray-100 text-gray-700' 
                                                        : 'text-gray-400 cursor-not-allowed'
                                            } transition`}
                                        >
                                            <span className="flex-1">{type.label}</span>
                                            {type.price > 0 && (
                                                <span className="text-xs">₹ {type.price.toLocaleString()}</span>
                                            )}
                                            {!isAvailable && (
                                                <span className='text-xs text-gray-400'>Not available</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Price Display */}
                    <div className='mt-2'>
                        <div className='flex items-baseline gap-2 flex-wrap'>
                            <span className='text-xs text-gray-500'>{getPriceLabel()}:</span>
                            <span className='text-xl font-bold text-[#ff4d2d]'>
                                ₹ {currentPrice.toLocaleString()}
                            </span>
                            {selectedRentType !== 'buy' && (
                                <span className='text-xs text-gray-500'>+ taxes</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quantity and Total */}
                <div className='flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3'>
                    {/* Quantity Controls */}
                    <div className='flex items-center gap-2 bg-gray-100 rounded-lg p-1'>
                        <button
                            onClick={handleDecrease}
                            className="p-2 bg-white rounded-lg hover:bg-gray-200 transition cursor-pointer"
                        >
                            <FaMinus size={12} />
                        </button>
                        <span className="w-10 text-center font-medium text-gray-700">{data.quantity}</span>
                        <button
                            onClick={handleIncrease}
                            className="p-2 bg-white rounded-lg hover:bg-gray-200 transition cursor-pointer"
                        >
                            <FaPlus size={12} />
                        </button>
                    </div>

                    {/* Total Price */}
                    <div className='text-right'>
                        <p className='text-xs text-gray-500'>Total</p>
                        <p className='text-xl font-bold text-gray-800'>
                            ₹ {totalPrice.toLocaleString()}
                        </p>
                    </div>

                    {/* Remove Button */}
                    <button
                        onClick={handleRemove}
                        className='p-2 rounded-full hover:bg-red-100 bg-red-50 text-red-500 transition cursor-pointer'
                    >
                        <FaRegTrashAlt size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CartItemCard;