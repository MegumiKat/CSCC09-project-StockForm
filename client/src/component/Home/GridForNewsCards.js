import React, { useState } from 'react';
import PropTypes from 'prop-types';
import NewsCard from './NewsCard';
import './GridForNewsCards.css';

const GridForNewsCards = ({ items }) => {
    const [index, setIndex] = useState(0);

    const goToNextPage = () => {
        setIndex((prevIndex) => (prevIndex + 1) % items.length);
    };

    const goToPreviousPage = () => {
        setIndex((prevIndex) => (prevIndex - 1 + items.length) % items.length);
    };

    const calculateStyle = (itemIndex) => {
        const offsetStep = 100;
        const scaleStep = 0.6;
        const opacityStep = 0.5;

        const relativeIndex = itemIndex - index;

        if (relativeIndex === 0) {
            return {
                transform: `translateX(0px) scale(1) rotateY(0deg)`,
                opacity: 1,
                zIndex: items.length,
            };
        }

        if (relativeIndex < 0) {
            const dist = Math.abs(relativeIndex);
            return {
                transform: `translateX(${-dist * offsetStep}px) scale(${scaleStep ** dist})`,
                opacity: opacityStep ** dist,
                zIndex: items.length - dist,
            };
        }

        const dist = Math.abs(relativeIndex);
        return {
            transform: `translateX(${dist * offsetStep}px) scale(${scaleStep ** dist})`,
            opacity: opacityStep ** dist,
            zIndex: items.length - dist,
        };
    };

    return (
        <div className="grid-for-news-cards-container">
            <button
                className="pagination-button left"
                onClick={goToPreviousPage}
            >
                Previous
            </button>
            <div className="carousel">
                {items.map((item, itemIndex) => (
                    <div
                        key={itemIndex}
                        className="carousel-item"
                        style={calculateStyle(itemIndex)}
                        onClick={() => setIndex(itemIndex)}
                    >
                        <NewsCard news={item} />
                    </div>
                ))}
            </div>
            <button
                className="pagination-button right"
                onClick={goToNextPage}
            >
                Next
            </button>
        </div>
    );
};

GridForNewsCards.propTypes = {
    items: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default GridForNewsCards;