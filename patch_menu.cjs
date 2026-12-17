const fs = require('fs');
let content = fs.readFileSync('src/pages/MenuManager.tsx', 'utf8');

// 1. Imports
content = content.replace(
  "import { Product, ProductCategory, RecipeItem } from '../types';",
  "import { Product, ProductCategory, RecipeItem, ProductVariant } from '../types';"
);

// 2. States
content = content.replace(
  "const [formPrice, setFormPrice] = useState<number | ''>('');",
  "const [formVariants, setFormVariants] = useState<ProductVariant[]>([]);\n  const [activeVariantTab, setActiveVariantTab] = useState<string>('');"
);
content = content.replace("const [formRecipe, setFormRecipe] = useState<RecipeItem[]>([]);\n", "");

// 3. openAddModal
content = content.replace("setFormPrice('');\n", "const defaultVariantId = `v_${Date.now()}`;\n    setFormVariants([{ id: defaultVariantId, size: 'Mặc định', price: 0, recipe: [] }]);\n    setActiveVariantTab(defaultVariantId);\n");
content = content.replace("setFormRecipe([]);\n", "");

// 4. openEditModal
content = content.replace("setFormPrice(product.price);\n", "const variants = product.variants ? JSON.parse(JSON.stringify(product.variants)) : [];\n    setFormVariants(variants);\n    setActiveVariantTab(variants.length > 0 ? variants[0].id : '');\n");
content = content.replace("setFormRecipe([...product.recipe]); // clone mảng recipe để sửa\n", "");

// 5. validateForm
content = content.replace("if (formPrice === '' || Number(formPrice) <= 0) return false;", "if (formVariants.length === 0) return false;\n    if (formVariants.some(v => v.price <= 0)) return false;");

// 6. handleSave
content = content.replace("if (formRecipe.length === 0) {\n      triggerToast('Vui lòng thêm ít nhất một nguyên liệu!', 'error');\n      return;\n    }", "if (formVariants.some(v => v.recipe.length === 0)) {\n      triggerToast('Mỗi kích cỡ phải có ít nhất 1 nguyên liệu!', 'error');\n      return;\n    }");
content = content.replace("price: Number(formPrice),\n      category: formCategory,\n      colorCode: formColorCode,\n      recipe: formRecipe", "category: formCategory,\n      colorCode: formColorCode,\n      variants: formVariants");

// 7. dynamic recipe handlers
content = content.replace(
  /const handleAddRecipeItem = \(e: React\.MouseEvent\) => \{[\s\S]*?const handleRemoveRecipeItem = \(index: number\) => \{\n    setFormRecipe\(prev => prev\.filter\(\(\_, i\) => i !== index\)\);\n  \};/,
  `const handleAddVariant = () => {
    const newId = \`v_\${Date.now()}\`;
    setFormVariants(prev => [...prev, { id: newId, size: 'M', price: 0, recipe: [] }]);
    setActiveVariantTab(newId);
  };

  const handleRemoveVariant = (variantId: string) => {
    setFormVariants(prev => {
      const updated = prev.filter(v => v.id !== variantId);
      if (activeVariantTab === variantId) {
        setActiveVariantTab(updated.length > 0 ? updated[0].id : '');
      }
      return updated;
    });
  };

  const handleUpdateVariantPrice = (variantId: string, price: number | '') => {
    setFormVariants(prev => prev.map(v => v.id === variantId ? { ...v, price: Number(price) } : v));
  };
  
  const handleUpdateVariantSize = (variantId: string, size: any) => {
    setFormVariants(prev => prev.map(v => v.id === variantId ? { ...v, size } : v));
  };

  const handleAddRecipeItem = (e: React.MouseEvent, variantId: string) => {
    e.preventDefault();
    if (!selectedIngredient || !selectedQty || selectedQty <= 0) {
      triggerToast('Vui lòng chọn nguyên liệu và nhập số lượng hợp lệ', 'error');
      return;
    }
    
    setFormVariants(prev => prev.map(variant => {
      if (variant.id === variantId) {
        const existingIndex = variant.recipe.findIndex(item => item.inventoryItemId === selectedIngredient);
        if (existingIndex >= 0) {
          const newRecipe = [...variant.recipe];
          newRecipe[existingIndex].quantity += Number(selectedQty);
          return { ...variant, recipe: newRecipe };
        }
        return { ...variant, recipe: [...variant.recipe, { inventoryItemId: selectedIngredient, quantity: Number(selectedQty) }] };
      }
      return variant;
    }));
    
    setSelectedIngredient('');
    setSelectedQty('');
  };

  const handleRemoveRecipeItem = (variantId: string, index: number) => {
    setFormVariants(prev => prev.map(variant => {
      if (variant.id === variantId) {
        return { ...variant, recipe: variant.recipe.filter((_, i) => i !== index) };
      }
      return variant;
    }));
  };`
);

// 8. Table Render
content = content.replace(
  "<td className=\"p-4 font-black text-emerald-600\">{new Intl.NumberFormat('vi-VN').format(product.price)}đ</td>",
  `<td className="p-4 font-black text-emerald-600">
                        {product.variants && product.variants.length > 1 
                          ? \`\${new Intl.NumberFormat('vi-VN').format(Math.min(...product.variants.map(v => v.price)))}đ - \${new Intl.NumberFormat('vi-VN').format(Math.max(...product.variants.map(v => v.price)))}đ\`
                          : \`\${new Intl.NumberFormat('vi-VN').format(product.variants?.[0]?.price || 0)}đ\`
                        }
                      </td>`
);

content = content.replace(
  /<td className="p-4">\s*\{product\.recipe\.length > 0 \? \([\s\S]*?\) : \(\s*<span className="text-sm text-slate-400 italic">Chưa cài đặt<\/span>\s*\)\}\s*<\/td>/,
  `<td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {product.variants?.map(v => (
                            <span key={v.id} className="text-xs bg-emerald-50 text-emerald-600 px-2 py-1 rounded-md border border-emerald-100 font-bold whitespace-nowrap">
                              Size {v.size}: {v.recipe.length} NL
                            </span>
                          ))}
                          {(!product.variants || product.variants.length === 0) && (
                            <span className="text-sm text-slate-400 italic">Chưa cài đặt</span>
                          )}
                        </div>
                      </td>`
);

// 9. Right Column Form
content = content.replace(
  /\{\/\* CỘT PHẢI: CÔNG THỨC TRỪ KHO \*\/\}[\s\S]*?(?=<\/form>)/,
  `{/* CỘT PHẢI: KÍCH CỠ & CÔNG THỨC TRỪ KHO */}
                     <div className="space-y-6">
                        <div className="border-b border-slate-100 pb-2 mb-2 flex justify-between items-end">
                          <h3 className="font-bold text-amber-800">Các Kích Cỡ & Công Thức</h3>
                          <button type="button" onClick={handleAddVariant} className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                             <Plus className="w-4 h-4" /> Thêm Size
                          </button>
                        </div>
                        
                        {formVariants.length === 0 ? (
                          <div className="text-center text-slate-400 py-10 flex flex-col items-center">
                            <p className="font-medium text-sm">Chưa có kích cỡ nào.</p>
                            <p className="text-xs mt-1 text-red-500">Món ăn cần ít nhất 1 kích cỡ!</p>
                          </div>
                        ) : (
                          <div>
                            {/* Tabs */}
                            <div className="flex gap-2 overflow-x-auto mb-4 custom-scrollbar pb-1">
                              {formVariants.map(variant => (
                                <button
                                  key={variant.id}
                                  type="button"
                                  onClick={() => setActiveVariantTab(variant.id)}
                                  className={\`px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-colors \${activeVariantTab === variant.id ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}\`}
                                >
                                  Size {variant.size}
                                </button>
                              ))}
                            </div>
                            
                            {/* Tab Content */}
                            {formVariants.map(variant => activeVariantTab === variant.id && (
                              <div key={variant.id} className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-4">
                                <div className="flex justify-between items-start mb-2">
                                  <div className="flex gap-4 flex-1">
                                    <div className="w-1/3">
                                      <label className="block text-xs font-bold text-slate-500 mb-1">Kích cỡ</label>
                                      <select 
                                        value={variant.size}
                                        onChange={(e) => handleUpdateVariantSize(variant.id, e.target.value)}
                                        className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                      >
                                        <option value="S">Size S</option>
                                        <option value="M">Size M</option>
                                        <option value="L">Size L</option>
                                        <option value="Mặc định">Mặc định</option>
                                      </select>
                                    </div>
                                    <div className="flex-1">
                                      <label className="block text-xs font-bold text-slate-500 mb-1">Giá Bán (VNĐ) <span className="text-red-500">*</span></label>
                                      <input 
                                        type="number" min="0" 
                                        value={variant.price || ''} 
                                        onChange={(e) => handleUpdateVariantPrice(variant.id, e.target.value ? Number(e.target.value) : '')} 
                                        className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-emerald-700 font-black focus:outline-none focus:ring-2 focus:ring-emerald-500" 
                                        placeholder="0" 
                                      />
                                    </div>
                                  </div>
                                  <button type="button" onClick={() => handleRemoveVariant(variant.id)} className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-5">
                                    <Trash2 className="w-5 h-5" />
                                  </button>
                                </div>
                                
                                <div className="border-t border-slate-200 pt-4">
                                  <h4 className="text-xs font-bold text-slate-500 mb-3">Thành phần nguyên liệu</h4>
                                  
                                  {/* Form Input Area */}
                                  <div className="flex gap-2 items-end mb-4">
                                     <div className="flex-1">
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Nguyên liệu</label>
                                        <select 
                                          value={selectedIngredient}
                                          onChange={(e) => setSelectedIngredient(e.target.value)}
                                          className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        >
                                          <option value="">-- Chọn --</option>
                                          {inventoryItems.map(invItem => (
                                            <option key={invItem.id} value={invItem.id}>{invItem.name}</option>
                                          ))}
                                        </select>
                                     </div>
                                     <div className="w-24 shrink-0">
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Số lượng</label>
                                        <input 
                                          type="number" min="0" step="0.1" 
                                          value={selectedQty}
                                          onChange={(e) => setSelectedQty(e.target.value === '' ? '' : Number(e.target.value))}
                                          placeholder="0.0"
                                          className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500" 
                                        />
                                     </div>
                                     <button 
                                        onClick={(e) => handleAddRecipeItem(e, variant.id)} 
                                        className="h-[42px] px-4 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1 transition-colors shrink-0"
                                     >
                                        <Plus className="w-4 h-4" /> Thêm
                                     </button>
                                  </div>
                                  
                                  {/* List Area */}
                                  <div>
                                     {variant.recipe.length === 0 ? (
                                       <div className="text-center text-slate-400 py-6 flex flex-col items-center bg-white rounded-lg border border-slate-100">
                                          <p className="font-medium text-xs text-red-500">Cần ít nhất 1 nguyên liệu!</p>
                                       </div>
                                     ) : (
                                       <div className="space-y-2 max-h-[250px] overflow-y-auto custom-scrollbar pr-2">
                                         {variant.recipe.map((recipeItem, idx) => {
                                           const itemDef = inventoryItems.find(i => i.id === recipeItem.inventoryItemId);
                                           return (
                                             <div key={idx} className="flex justify-between items-center bg-white p-2.5 border border-slate-200 rounded-lg shadow-sm">
                                               <div className="flex-1">
                                                 <p className="text-sm font-bold text-slate-700">{itemDef?.name || 'Nguyên liệu không xác định'}</p>
                                               </div>
                                               <div className="flex items-center gap-4">
                                                 <div className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                                                   {recipeItem.quantity} {itemDef?.unit || '-'}
                                                 </div>
                                                 <button onClick={(e) => { e.preventDefault(); handleRemoveRecipeItem(variant.id, idx); }} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0">
                                                    <Trash2 className="w-4 h-4" />
                                                 </button>
                                               </div>
                                             </div>
                                           )
                                         })}
                                       </div>
                                     )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                     </div>
                  </div>

                  {/* CỘT TRÁI: Dành cho Giá, nếu có formPrice thì bỏ đi */}
`
);

// 10. Remove the old price input field in the left column
content = content.replace(
  /<div className="grid grid-cols-2 gap-4">[\s\S]*?<div>\s*<label className="block text-sm font-bold text-slate-700 mb-2">Giá Bán \(VNĐ\) <span className="text-red-500">\*<\/span><\/label>\s*<input type="number" min="0" value=\{formPrice\} onChange=\{\(e\) => setFormPrice\(e\.target\.value \? Number\(e\.target\.value\) : ''\)\} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-emerald-700 font-black focus:ring-2 focus:ring-emerald-500 focus:bg-white" placeholder="0" \/>\s*<\/div>\s*<div>/,
  `<div className="grid grid-cols-1 gap-4">
                           <div>`
);

fs.writeFileSync('src/pages/MenuManager.tsx', content);
