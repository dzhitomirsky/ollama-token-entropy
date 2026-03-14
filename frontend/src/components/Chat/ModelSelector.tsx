import { useEffect, useState } from 'react';

interface ModelSelectorProps {
  models: string[];
  selected: string;
  onChange: (model: string) => void;
  getModels: () => Promise<string[]>;
}

export const ModelSelector = ({ models: initialModels, selected, onChange, getModels }: ModelSelectorProps) => {
  const [models, setModels] = useState<string[]>(initialModels);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchModels = async () => {
      setLoading(true);
      try {
        const fetchedModels = await getModels();
        setModels(fetchedModels);
      } catch (error) {
        console.error('Error fetching models:', error);
      } finally {
        setLoading(false);
      }
    };

    if (models.length === 0) {
      fetchModels();
    }
  }, [getModels, models.length]);

  return (
    <div className="model-selector">
      <label htmlFor="model">Model:</label>
      <select id="model" value={selected} onChange={(e) => onChange(e.target.value)} disabled={loading}>
        {loading && <option>Loading models...</option>}
        {!loading && models.length === 0 && <option>No models available</option>}
        {models.map((model) => (
          <option key={model} value={model}>
            {model}
          </option>
        ))}
      </select>
    </div>
  );
};
