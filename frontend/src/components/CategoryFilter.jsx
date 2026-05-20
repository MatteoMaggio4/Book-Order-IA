function CategoryFilter({ categories, selected, onSelect, className = '' }) {
  return (
    <div className={`flex gap-2 overflow-x-auto pb-2 scrollbar-none ${className}`}>
      {['Tutto', ...categories].map((category) => {
        const active = selected === category;

        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            className={`min-h-11 shrink-0 border px-4 text-xs font-black uppercase tracking-[0.2em] transition-[transform,background-color,color,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-0.5 ${
              active
                ? 'border-ember bg-ember text-white shadow-inferno'
                : 'border-bone/10 bg-void/70 text-smoke hover:border-bone/35 hover:text-bone'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilter;
