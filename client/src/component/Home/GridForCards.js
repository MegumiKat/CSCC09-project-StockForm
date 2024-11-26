
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Card from './Card';
import './GridForCards.css';

const GridForCards = ({ items , renderCard}) => {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const totalPages = Math.ceil(items.length / itemsPerPage);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentItems = items.slice(startIndex, startIndex + itemsPerPage);

    const goToNextPage = () => {
        setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages));
    };

    const goToPreviousPage = () => {
        setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
    };

    return (
        <div>
            <div className="paginated-list">
                {currentItems.map((item) => (
                    renderCard ? renderCard(item) : <Card key={item.stockCode} stock={item} />
                ))}
            </div>

            <div className="pagination-controls">
                <button onClick={goToPreviousPage} disabled={currentPage === 1}>
                    Previous
                </button>
                <span>
                    Page {currentPage} of {totalPages}
                </span>
                <button onClick={goToNextPage} disabled={currentPage === totalPages}>
                    Next
                </button>
            </div>
        </div>
    );
};

GridForCards.propTypes = {
    items: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default GridForCards;