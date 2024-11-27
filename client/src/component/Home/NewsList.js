import React from 'react';
import NewsCard from './NewsCard';

function NewsList({ filteredNews }) {
    const newsCards = filteredNews.map((newsItem, index) => (
        <NewsCard key={index} news={newsItem} />
    ));

    return (
        <div className="news-list">
            {newsCards}
        </div>
    );
}

export default NewsList;