import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { STUDIO_IMAGE_PRESETS } from '../../data/seedCatalog';
import { uploadProductImage } from '../../firebase/storeService';
import { slugify } from '../../utils/commerce';
import type { Category, CategorySlug, Product } from '../../types/store';

interface AdminProductFormProps {
  initial?: Product | null;
  categories: Category[];
  onSave: (id: string, payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  onCancel: () => void;
}

export function AdminProductForm({ initial, categories, onSave, onCancel }: AdminProductFormProps) {
  const isNew = !initial;
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [priceXof, setPriceXof] = useState(String(initial?.priceXof ?? 50000));
  const [categorySlug, setCategorySlug] = useState<CategorySlug>(initial?.categorySlug ?? 'mode');
  const [subcategory, setSubcategory] = useState(initial?.subcategory ?? 'Chaussures');
  const [stock, setStock] = useState(String(initial?.stock ?? 10));
  const [available, setAvailable] = useState(initial?.available ?? true);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [isDemo, setIsDemo] = useState(initial?.isDemo ?? false);
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [specsText, setSpecsText] = useState((initial?.specs ?? []).join('\n'));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Veuillez choisir une image inférieure à 4 Mo.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const url = await uploadProductImage(file);
      setImageUrl(url);
    } catch (err) {
      console.error(err);
      setError(
        'Le téléversement Firebase Storage a échoué (vérifiez les règles Storage dans la console Firebase). Vous pouvez aussi coller une URL d’image https:// ou choisir un visuel studio ci-dessous.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Le nom du produit doit contenir au moins 2 caractères.');
      return;
    }
    if (description.trim().length < 10) {
      setError('La description doit contenir au moins 10 caractères.');
      return;
    }
    const parsedPrice = Number(priceXof);
    const parsedStock = Number(stock);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Le prix en FCFA doit être un nombre positif.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setError('Le stock doit être un nombre positif.');
      return;
    }

    const matchingCategory = categories.find((c) => c.slug === categorySlug);
    const categoryId = matchingCategory?.id ?? `cat-${categorySlug}`;
    const slug = initial?.slug || slugify(name) || `produit-${Date.now()}`;
    const productId = initial?.id || `${slug.slice(0, 60)}-${Date.now().toString(36)}`;
    const specs = specsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    setSaving(true);
    try {
      await onSave(
        productId,
        {
          slug,
          name: name.trim(),
          description: description.trim(),
          priceXof: Math.round(parsedPrice),
          categoryId,
          categorySlug,
          subcategory: subcategory.trim() || 'Article',
          stock: Math.round(parsedStock),
          available,
          featured,
          imageUrl: imageUrl.trim(),
          specs,
          isDemo,
        },
        isNew
      );
    } catch (err) {
      console.error(err);
      setError('Erreur lors de l’enregistrement du produit dans Firestore.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-[#111113] w-full max-w-2xl border border-black/15 my-8 animate-scs-in">
        <div className="px-6 py-4 border-b border-black/10 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">
            {isNew ? 'Ajouter un produit' : 'Modifier le produit'}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer le formulaire produit"
            className="p-2 text-black/60 hover:text-black cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs leading-relaxed">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="prod-name" className="block text-xs font-semibold text-black/75 mb-1">
                Nom du produit *
              </label>
              <input
                id="prod-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-xs font-semibold text-black/75 mb-1">
                Catégorie *
              </label>
              <select
                id="prod-cat"
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value as CategorySlug)}
                className="w-full px-3 py-2 bg-white border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
              >
                <option value="mode">Mode &amp; Accessoires</option>
                <option value="solaire">Énergie Solaire</option>
                <option value="electromenager">Électroménager</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-sub" className="block text-xs font-semibold text-black/75 mb-1">
                Sous-catégorie *
              </label>
              <input
                id="prod-sub"
                type="text"
                required
                maxLength={60}
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="Ex. Chaussures, Parfums, Batteries Lithium..."
                className="w-full px-3 py-2 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-black/75 mb-1">
                Prix (FCFA) *
              </label>
              <input
                id="prod-price"
                type="number"
                min={0}
                required
                value={priceXof}
                onChange={(e) => setPriceXof(e.target.value)}
                className="w-full px-3 py-2 border border-black/20 text-sm tabular-nums focus:border-[#8B6B23] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-semibold text-black/75 mb-1">
                Stock disponible *
              </label>
              <input
                id="prod-stock"
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 border border-black/20 text-sm tabular-nums focus:border-[#8B6B23] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-semibold text-black/75 mb-1">
              Description *
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              required
              maxLength={1500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
            />
          </div>

          {/* Image upload + URL + studio presets */}
          <div className="space-y-2.5 p-4 bg-[#F8F7F3] border border-black/10">
            <label htmlFor="prod-img" className="block text-xs font-semibold text-black/75">
              Image du produit (téléversement, URL ou visuel studio)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="prod-img"
                type="text"
                maxLength={600}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... ou /src/assets/images/..."
                className="flex-1 px-3 py-2 bg-white border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
              />
              <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0A0A0B] text-white text-xs font-semibold hover:bg-[#8B6B23] transition-colors cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uploading ? 'Envoi...' : 'Importer'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {STUDIO_IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className="px-2.5 py-1 text-xs border border-black/15 bg-white hover:border-[#8B6B23] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="px-2.5 py-1 text-xs border border-black/15 bg-white text-black/60 hover:text-black cursor-pointer"
              >
                Schéma minimal
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="prod-specs" className="block text-xs font-semibold text-black/75 mb-1">
              Caractéristiques (une par ligne, max 10)
            </label>
            <textarea
              id="prod-specs"
              rows={3}
              value={specsText}
              onChange={(e) => setSpecsText(e.target.value)}
              placeholder={'Garantie 24 mois\nBasse consommation'}
              className="w-full px-3 py-2 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-medium">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="accent-[#1B6B4A] w-4 h-4"
              />
              <span>Visible et disponible à la vente</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-[#8B6B23] w-4 h-4"
              />
              <span>Mettre en avant</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isDemo}
                onChange={(e) => setIsDemo(e.target.checked)}
                className="accent-black w-4 h-4"
              />
              <span>Marquer comme article de démo</span>
            </label>
          </div>

          <div className="pt-4 border-t border-black/10 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 border border-black/20 text-sm font-medium hover:border-black cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 bg-[#0A0A0B] text-white text-sm font-semibold hover:bg-[#8B6B23] transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Enregistrement...' : isNew ? 'Créer le produit' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
