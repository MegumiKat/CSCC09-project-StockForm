import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import NewsCard from './NewsCard';
import './GridForNewsCards.css';

const GridForNewsCards = ({ items }) => {
    const [currentIndex, setCurrentIndex] = useState(0); // 当前中心项的索引

    const layout = () => {
        const offsetStep = 150; // X轴偏移距离
        const scaleStep = 0.8; // 缩放比例
        const opacityStep = 0.5; // 不透明度变化

        const cards = document.querySelectorAll('.carousel-item');
        cards.forEach((card, i) => {
            const dist = Math.abs(i - currentIndex); // 当前项距离中心的索引差
            const sign = i - currentIndex > 0 ? 1 : -1; // 判断方向
            let xOffset = (i - currentIndex) * offsetStep;

            if (i !== currentIndex) {
                xOffset += 100 * -sign; // 非中心项的偏移
            }

            const scale = scaleStep ** dist; // 根据距离计算缩放
            const rotateY = 30 * sign; // 添加旋转
            card.style.transform = `translateX(${xOffset}px) scale(${scale}) rotateY(${rotateY}deg)`;
            card.style.opacity = opacityStep ** dist; // 根据距离计算透明度
            card.style.zIndex = items.length - dist; // 设置堆叠层级
        });
    };

    const goToNext = () => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % items.length);
    };

    const goToPrevious = () => {
        setCurrentIndex((prevIndex) => (prevIndex - 1 + items.length) % items.length);
    };

    useEffect(() => {
        layout(); // 每次中心索引更新后重新布局
    }, [currentIndex]);

    useEffect(() => {
        const interval = setInterval(() => {
            goToNext();
        }, 3000); 
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="carousel-container">
            <div className="carousel">
                {items.map((item, index) => (
                    <div
                        key={index}
                        className="carousel-item"
                        onClick={() => setCurrentIndex(index)} // 点击切换到该项
                    >
                        <NewsCard news={item} />
                    </div>
                ))}
            </div>
        </div>
    );
};

GridForNewsCards.propTypes = {
    items: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default GridForNewsCards;