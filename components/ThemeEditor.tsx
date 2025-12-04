import React, { useState } from 'react';
import { ThemeColors } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { X, Palette, Check } from 'lucide-react';

interface ThemeEditorProps {
    currentTheme: ThemeColors;
    customThemes: ThemeColors[];
    onApplyTheme: (theme: ThemeColors) => void;
    onSaveCustomTheme: (theme: ThemeColors) => void;
    onClose: () => void;
}

const PRESET_THEMES: ThemeColors[] = [
    {
        id: 'default',
        name: 'Default Blue',
        primary: '#3b82f6',
        accent: '#60a5fa',
        background: '#0f172a',
        surface: '#1e293b',
        success: '#10b981',
        danger: '#ef4444'
    },
    {
        id: 'green',
        name: 'Emerald Green',
        primary: '#10b981',
        accent: '#34d399',
        background: '#064e3b',
        surface: '#065f46',
        success: '#10b981',
        danger: '#ef4444'
    },
    {
        id: 'purple',
        name: 'Royal Purple',
        primary: '#8b5cf6',
        accent: '#a78bfa',
        background: '#1e1b4b',
        surface: '#312e81',
        success: '#10b981',
        danger: '#ef4444'
    },
    {
        id: 'orange',
        name: 'Sunset Orange',
        primary: '#f97316',
        accent: '#fb923c',
        background: '#431407',
        surface: '#7c2d12',
        success: '#10b981',
        danger: '#ef4444'
    },
    {
        id: 'red',
        name: 'Crimson Red',
        primary: '#ef4444',
        accent: '#f87171',
        background: '#450a0a',
        surface: '#7f1d1d',
        success: '#10b981',
        danger: '#ef4444'
    },
    {
        id: 'cyan',
        name: 'Ocean Cyan',
        primary: '#06b6d4',
        accent: '#22d3ee',
        background: '#083344',
        surface: '#164e63',
        success: '#10b981',
        danger: '#ef4444'
    }
];

const ThemeEditor: React.FC<ThemeEditorProps> = ({
    currentTheme,
    customThemes,
    onApplyTheme,
    onSaveCustomTheme,
    onClose
}) => {
    const { t } = useLanguage();
    const [selectedTheme, setSelectedTheme] = useState<ThemeColors>(currentTheme);
    const [isCustom, setIsCustom] = useState(false);

    const handleColorChange = (key: keyof ThemeColors, value: string) => {
        setSelectedTheme(prev => ({
            ...prev,
            [key]: value
        }));
        setIsCustom(true);
    };

    const handleApply = () => {
        if (isCustom) {
            const customTheme: ThemeColors = {
                ...selectedTheme,
                id: `custom_${Date.now()}`,
                name: t.custom_theme
            };
            onSaveCustomTheme(customTheme);
            onApplyTheme(customTheme);
        } else {
            onApplyTheme(selectedTheme);
        }
        onClose();
    };

    const handlePresetSelect = (theme: ThemeColors) => {
        setSelectedTheme(theme);
        setIsCustom(false);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-trade-panel w-full max-w-4xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-trade-surface/50">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                            <Palette className="w-7 h-7" />
                            {t.theme_editor}
                        </h2>
                        <p className="text-slate-400 text-sm mt-1">Customize platform colors and appearance</p>
                    </div>
                    <button onClick={onClose} className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-slate-700 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Preset Themes */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-4">{t.presets}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {PRESET_THEMES.map(theme => (
                                <button
                                    key={theme.id}
                                    onClick={() => handlePresetSelect(theme)}
                                    className={`p-4 rounded-xl border-2 transition-all ${selectedTheme.id === theme.id && !isCustom
                                            ? 'border-trade-accent bg-trade-accent/10'
                                            : 'border-slate-700 hover:border-slate-500 bg-trade-surface'
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="font-bold text-white text-sm">{theme.name}</span>
                                        {selectedTheme.id === theme.id && !isCustom && (
                                            <Check className="w-5 h-5 text-trade-accent" />
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="w-8 h-8 rounded" style={{ backgroundColor: theme.primary }} />
                                        <div className="w-8 h-8 rounded" style={{ backgroundColor: theme.accent }} />
                                        <div className="w-8 h-8 rounded" style={{ backgroundColor: theme.surface }} />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Custom Colors */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-4">{t.colors}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <ColorPicker
                                label={t.primary_color}
                                value={selectedTheme.primary}
                                onChange={(val) => handleColorChange('primary', val)}
                            />
                            <ColorPicker
                                label={t.accent_color}
                                value={selectedTheme.accent}
                                onChange={(val) => handleColorChange('accent', val)}
                            />
                            <ColorPicker
                                label={t.background_color}
                                value={selectedTheme.background}
                                onChange={(val) => handleColorChange('background', val)}
                            />
                            <ColorPicker
                                label={t.surface_color}
                                value={selectedTheme.surface}
                                onChange={(val) => handleColorChange('surface', val)}
                            />
                            <ColorPicker
                                label={t.success_color}
                                value={selectedTheme.success}
                                onChange={(val) => handleColorChange('success', val)}
                            />
                            <ColorPicker
                                label={t.danger_color}
                                value={selectedTheme.danger}
                                onChange={(val) => handleColorChange('danger', val)}
                            />
                        </div>
                    </div>

                    {/* Preview */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-4">Preview</h3>
                        <div
                            className="p-6 rounded-xl border border-slate-700"
                            style={{ backgroundColor: selectedTheme.background }}
                        >
                            <div
                                className="p-4 rounded-lg mb-4"
                                style={{ backgroundColor: selectedTheme.surface }}
                            >
                                <h4 className="text-white font-bold mb-2">Sample Card</h4>
                                <p className="text-slate-300 text-sm mb-4">This is how your platform will look with the selected theme.</p>
                                <div className="flex gap-2">
                                    <button
                                        className="px-4 py-2 rounded-lg font-bold text-white"
                                        style={{ backgroundColor: selectedTheme.primary }}
                                    >
                                        Primary Button
                                    </button>
                                    <button
                                        className="px-4 py-2 rounded-lg font-bold text-white"
                                        style={{ backgroundColor: selectedTheme.accent }}
                                    >
                                        Accent Button
                                    </button>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <div
                                    className="flex-1 p-3 rounded-lg text-white font-bold text-center"
                                    style={{ backgroundColor: selectedTheme.success }}
                                >
                                    Success
                                </div>
                                <div
                                    className="flex-1 p-3 rounded-lg text-white font-bold text-center"
                                    style={{ backgroundColor: selectedTheme.danger }}
                                >
                                    Danger
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-700 bg-trade-surface/50 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold transition-colors"
                    >
                        {t.cancel}
                    </button>
                    <button
                        onClick={handleApply}
                        className="flex-1 px-6 py-3 bg-trade-accent hover:bg-blue-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20"
                    >
                        {t.apply_theme}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ColorPicker = ({ label, value, onChange }: { label: string; value: string; onChange: (val: string) => void }) => (
    <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-300 uppercase">{label}</label>
        <div className="flex gap-3 items-center">
            <input
                type="color"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-16 h-12 rounded-lg cursor-pointer border-2 border-slate-700"
            />
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white font-mono text-sm focus:outline-none focus:border-trade-accent transition-colors"
                placeholder="#000000"
            />
        </div>
    </div>
);

export default ThemeEditor;
