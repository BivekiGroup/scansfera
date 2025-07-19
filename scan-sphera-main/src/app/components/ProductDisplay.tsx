'use client';

import Image from 'next/image';
import { FC, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowRight, FiPackage } from 'react-icons/fi';
import { SearchResponse } from '@/types';

interface Product {
  name: string;
  articleId: string;
  price: number;
  image: string;
  brand?: string;
}

interface ProductDisplayProps {
  products: Product[];
  onSearchComplete?: (data: SearchResponse, searchQuery?: string) => void;
}

const ProductDisplay: FC<ProductDisplayProps> = ({
  products: initialProducts,
  onSearchComplete,
}) => {
  const [query, setQuery] = useState('');
  const [myArticle, setMyArticle] = useState('');
  const [competitorArticle, setCompetitorArticle] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [maxItems, setMaxItems] = useState(100);

  // Имитация поиска
  const handleSearch = async () => {
    if (!query || !myArticle) {
      // Показываем тестовые данные, если не заполнены все поля
      setIsSearching(true);
      setProducts([]);

      // Имитируем загрузку данных
      setTimeout(() => {
        setProducts(initialProducts);
        setIsSearching(false);
      }, 800);
      return;
    }

    try {
      setIsSearching(true);
      setProducts([]);

      // Делаем реальный API-запрос
      const response = await fetch('/api/parser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          myArticleId: myArticle,
          competitorArticleId: competitorArticle || '', // Пустая строка, если артикул конкурента не указан
          enhancedScraping: true, // Всегда включен расширенный парсинг
          maxItems: maxItems, // Количество товаров устанавливает пользователь
        }),
      });

      if (!response.ok) {
        throw new Error('Ошибка при выполнении запроса');
      }

      const data: SearchResponse = await response.json();
      console.log('Получены данные от сервера:', data);
      console.log('Тип данных:', typeof data);
      console.log('Есть ли поле products:', 'products' in data);
      console.log('Значение data.products:', data.products);

      // Проверяем, что данные корректны
      if (!data.products || data.products.length === 0) {
        console.error('Некорректная структура данных:', data);
        console.error('Поля в ответе:', Object.keys(data));
        throw new Error('Данные о товарах не найдены в ответе сервера');
      }

      // Обновляем локальное состояние с новой структурой данных
      const productsList: Product[] = data.products.map(product => ({
        name: product.name || 'Без названия',
        articleId: product.article || '',
        price: product.price || 0,
        image: product.imageUrl || '',
        brand: product.brand || 'Без бренда'
      }));
      
      setProducts(productsList);
      setIsSearching(false);

      // Передаем данные родительскому компоненту
      if (onSearchComplete) {
        onSearchComplete(data, query);
      }
    } catch (error) {
      console.error('Ошибка при поиске:', error);
      alert('Произошла ошибка при поиске. Пожалуйста, попробуйте еще раз.');
    } finally {
      setIsSearching(false);
    }
  };

  // Автоматический поиск при нажатии Enter
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="p-4 rounded-xl h-full flex flex-col relative overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at top right, #f8c4ff, #a468ef, #7e52eb, #667aef)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderRadius: '1rem',
      }}
    >
      {/* Форма поиска */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex flex-col gap-3 mb-4 z-10"
      >
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Введите запрос..."
            className="bg-white/90 w-full px-4 py-2.5 rounded-full outline-none text-sm shadow-md"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSearch}
            className="absolute right-1 top-1 bg-pink-500 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-md"
          >
            <FiArrowRight size={18} />
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={myArticle}
            onChange={(e) => setMyArticle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ваш артикул..."
            className="bg-white/90 flex-1 px-4 py-2.5 rounded-full outline-none text-sm shadow-md"
          />
          <input
            type="text"
            value={competitorArticle}
            onChange={(e) => setCompetitorArticle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Артикул конкурента (опционально)..."
            className="bg-white/90 flex-1 px-4 py-2.5 rounded-full outline-none text-sm shadow-md"
          />
        </motion.div>

        {/* Simplified Max Items Field */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center gap-3 bg-white/70 rounded-xl px-4 py-3 shadow-md"
        >
          <label className="text-sm font-medium text-gray-700 min-w-max">Максимум товаров:</label>
          <input
            type="number"
            value={maxItems}
            onChange={(e) => setMaxItems(Math.max(30, Math.min(500, parseInt(e.target.value) || 100)))}
            min="30"
            max="500"
            className="bg-white/90 px-3 py-2 rounded-md text-sm outline-none shadow-sm flex-1"
          />
          <span className="text-xs text-gray-500">30-500</span>
        </motion.div>

        {maxItems > 100 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
            className="text-xs text-amber-700 bg-amber-50/80 rounded-lg px-3 py-2"
          >
            ⚡ Поиск более 100 товаров может занять значительное время (до 2-3 минут)
          </motion.div>
        )}
      </motion.div>

      {/* Индикатор загрузки */}
      {isSearching && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 flex items-center justify-center"
        >
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-transparent border-t-pink-500 rounded-full animate-spin mb-3"></div>
            <p className="text-white/90 text-sm font-medium">Товары парсятся...</p>
          </div>
        </motion.div>
      )}

      {/* Список товаров */}
      {!isSearching && (
        <div className="flex-1 overflow-auto flex flex-col gap-2">
          <AnimatePresence>
            {products && products.length > 0
              ? products.map((product, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.15,
                      type: 'spring',
                      stiffness: 100,
                    }}
                    className="bg-white rounded-xl p-3 flex items-start hover:bg-pink-50/70 transition-colors duration-200"
                  >
                    <div className="flex items-start gap-3 w-full">
                      <div className="relative w-16 h-16 min-w-16 rounded-lg overflow-hidden">
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={64}
                          height={64}
                          className="object-cover"
                          onError={(e) => {
                            // Заменяем битые изображения на заглушку
                            const target = e.target as HTMLImageElement;
                            target.onerror = null;
                            target.src = '/images/no-image.svg';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm mb-2 leading-tight">{product.name}</h3>
                        <div className="flex items-center justify-between w-full">
                          <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium flex-shrink-0">
                            ID: {product.articleId}
                          </span>
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold whitespace-nowrap flex-shrink-0 ml-2">
                            {product.price.toLocaleString()} ₽
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              : null}
          </AnimatePresence>

          {/* Подсказка, что нужно ввести артикулы */}
          {products.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center text-white/80 flex-1 flex flex-col justify-center items-center p-4"
            >
              <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                  rotate: [0, 2, -2, 0],
                }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'mirror',
                  duration: 2,
                }}
              >
                <FiPackage size={40} className="mb-3" />
              </motion.div>
              <p className="text-sm">
                Введите артикулы и нажмите поиск для сравнения товаров
              </p>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default ProductDisplay;
