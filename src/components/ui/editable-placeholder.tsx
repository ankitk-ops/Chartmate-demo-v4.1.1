'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface EditablePlaceholderProps {
  placeholder: string;
  onSave: (value: string) => void;
  getSuggestions?: (context: string) => Promise<string[]>;
  context?: string;
  className?: string;
}

export function EditablePlaceholder({
  placeholder,
  onSave,
  getSuggestions,
  context = '',
  className,
}: EditablePlaceholderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  useEffect(() => {
    if (isEditing && getSuggestions && showSuggestions) {
      setIsLoadingSuggestions(true);
      getSuggestions(context || placeholder)
        .then((results) => {
          setSuggestions(results);
          setIsLoadingSuggestions(false);
        })
        .catch(() => {
          setSuggestions([]);
          setIsLoadingSuggestions(false);
        });
    }
  }, [isEditing, showSuggestions, getSuggestions, context, placeholder]);

  const handleSave = () => {
    if (value.trim()) {
      onSave(value);
      setIsEditing(false);
      setValue('');
      setShowSuggestions(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setValue('');
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setValue(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleClick = () => {
    setIsEditing(true);
    setShowSuggestions(true);
  };

  if (!isEditing) {
    return (
      <span
        onClick={handleClick}
        className={cn(
          'inline-flex items-center gap-1 cursor-pointer group transition-all',
          'border-b-2 border-dotted border-primary/40 hover:border-primary',
          'px-2 py-0.5 rounded',
          'hover:bg-primary/5',
          className
        )}
      >
        <span className="text-muted-foreground group-hover:text-foreground transition-colors">
          {placeholder}
        </span>
        <Pencil className="w-3 h-3 text-muted-foreground group-hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
      </span>
    );
  }

  return (
    <Popover open={showSuggestions && suggestions.length > 0} onOpenChange={setShowSuggestions}>
      <PopoverTrigger asChild>
        <span className="inline-flex items-center gap-1">
          <Input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSave();
              } else if (e.key === 'Escape') {
                handleCancel();
              }
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder={placeholder}
            className="inline-flex h-7 w-48 text-sm"
          />
          <Button
            size="sm"
            variant="ghost"
            onClick={handleSave}
            className="h-7 w-7 p-0"
          >
            <Check className="w-4 h-4 text-green-600" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCancel}
            className="h-7 w-7 p-0"
          >
            <X className="w-4 h-4 text-red-600" />
          </Button>
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-2" align="start">
        {isLoadingSuggestions ? (
          <div className="text-sm text-muted-foreground py-2 px-3">
            Loading suggestions...
          </div>
        ) : suggestions.length > 0 ? (
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground px-3 py-1">
              Suggestions:
            </div>
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-accent rounded transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
