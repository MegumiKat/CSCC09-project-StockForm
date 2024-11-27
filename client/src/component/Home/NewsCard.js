import React from 'react';
import './NewsCard.css';

function NewsCard({ news }) {
    const { headline, source, url, image } = news;

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', color: 'inherit' }}
        >
            <div
                className="news-card-container"
                style={{
                    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    color: 'white',
                }}
            >
                <div className="news-card-header">
                    <h2>{headline}</h2>
                    <p>{source}</p>
                </div>
            </div>
        </a>
    );
}

export default NewsCard;