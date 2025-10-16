'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EditablePlaceholder } from '@/components/ui/editable-placeholder';
import { CheckCircle2, Circle } from 'lucide-react';

interface NoteRendererProps {
  noteText: string;
  onPlaceholderSave?: (path: string[], value: string) => void;
  getSuggestions?: (context: string) => Promise<string[]>;
  isFinalized?: boolean;
}

interface NoteSection {
  id: string;
  title: string;
  content: string;
  level: number; // 1 = ##, 2 = ###, etc.
  hasSubsections: boolean;
}

export function NoteRenderer({ noteText, onPlaceholderSave, getSuggestions, isFinalized = false }: NoteRendererProps) {
  const [editedNote, setEditedNote] = React.useState(noteText);

  React.useEffect(() => {
    setEditedNote(noteText);
  }, [noteText]);

  const handlePlaceholderChange = (sectionId: string, placeholder: string, value: string) => {
    setEditedNote(prev => {
      const newText = prev.replace(placeholder, value);
      if (onPlaceholderSave) {
        onPlaceholderSave(['note', sectionId], value);
      }
      return newText;
    });
  };

  // Parse note into sections based on markdown headers
  const parseSections = (text: string): NoteSection[] => {
    console.log('🔍 NoteRenderer parseSections called with text length:', text?.length || 0);
    console.log('📝 First 300 chars:', text?.substring(0, 300) || 'EMPTY');
    
    const lines = text.split('\n');
    const sections: NoteSection[] = [];
    let currentSection: NoteSection | null = null;
    let contentBuffer: string[] = [];
    let sectionCounter = 0; // Add counter for unique IDs

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check for markdown headers
      const headerMatch = line.match(/^(#{1,4})\s+(.+)$/);
      
      if (headerMatch) {
        console.log('✅ Found markdown header:', headerMatch[0]);
        // Save previous section
        if (currentSection) {
          currentSection.content = contentBuffer.join('\n').trim();
          sections.push(currentSection);
        }
        
        // Start new section
        const level = headerMatch[1].length;
        const title = headerMatch[2];
        // Create unique ID with counter to prevent duplicates
        const baseId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const id = `${baseId}-${sectionCounter++}`;
        
        currentSection = {
          id,
          title,
          content: '',
          level,
          hasSubsections: false,
        };
        contentBuffer = [];
      } else if (line.match(/^---+$/)) {
        // Separator line - skip
        continue;
      } else {
        // Regular content
        contentBuffer.push(line);
      }
    }
    
    // Save last section
    if (currentSection) {
      currentSection.content = contentBuffer.join('\n').trim();
      sections.push(currentSection);
    }

    console.log(`✅ Parsed ${sections.length} sections from note`);
    if (sections.length === 0) {
      console.error('❌ NO SECTIONS FOUND - Note may be missing markdown headers (##)');
    }

    return sections;
  };

  const renderTextWithPlaceholders = (text: string, sectionId: string) => {
    if (!text) return null;

    // Split by placeholders while keeping them
    const parts = text.split(/(\[PLACEHOLDER:?[^\]]*\])/g);

    return (
      <div className="space-y-2">
        {parts.map((part, index) => {
          const placeholderMatch = part.match(/\[PLACEHOLDER:?\s*([^\]]*)\]/);
          
          if (placeholderMatch) {
            const fullPlaceholder = part;
            const description = placeholderMatch[1] || 'Enter value';
            
            // If finalized, show as static text with underscores
            if (isFinalized) {
              return (
                <span key={`${sectionId}-placeholder-${index}`} className="border-b border-dashed border-muted-foreground/30 px-1">
                  _____________
                </span>
              );
            }
            
            return (
              <div key={`${sectionId}-placeholder-${index}`} className="inline-block">
                <EditablePlaceholder
                  placeholder={description}
                  onSave={(value) => handlePlaceholderChange(sectionId, fullPlaceholder, value)}
                  getSuggestions={getSuggestions}
                  context={text}
                />
              </div>
            );
          }
          
          // Regular text - format it nicely
          return (
            <span key={`${sectionId}-text-${index}`}>
              {formatTextContent(part)}
            </span>
          );
        })}
      </div>
    );
  };

  const formatTextContent = (text: string) => {
    if (!text) return null;

    const lines = text.split('\n');
    
    return lines.map((line, idx) => {
      // Check for various formatting patterns
      
      // Bullet points
      if (line.match(/^\s*[-•]\s+/)) {
        const content = line.replace(/^\s*[-•]\s+/, '');
        return (
          <div key={idx} className="flex items-start gap-2 ml-4 my-1">
            <Circle className="w-2 h-2 mt-2 fill-current text-primary" />
            <span className="flex-1">{formatInlineStyles(content)}</span>
          </div>
        );
      }
      
      // Checklist items
      if (line.match(/^\s*\[[x ]\]\s+/)) {
        const isChecked = line.includes('[x]');
        const content = line.replace(/^\s*\[[x ]\]\s+/, '');
        return (
          <div key={idx} className="flex items-start gap-2 ml-4 my-1">
            {isChecked ? (
              <CheckCircle2 className="w-4 h-4 mt-1 text-green-600" />
            ) : (
              <Circle className="w-4 h-4 mt-1 text-gray-400" />
            )}
            <span className={`flex-1 ${isChecked ? 'text-muted-foreground' : ''}`}>
              {formatInlineStyles(content)}
            </span>
          </div>
        );
      }
      
      // Field labels (e.g., "Name: value")
      if (line.match(/^\s*\*?\*?([A-Z][^:]+):\*?\*?\s+/)) {
        const match = line.match(/^\s*\*?\*?([A-Z][^:]+):\*?\*?\s+(.+)$/);
        if (match) {
          return (
            <div key={idx} className="my-1.5">
              <span className="font-semibold text-primary">{match[1]}:</span>{' '}
              <span>{formatInlineStyles(match[2])}</span>
            </div>
          );
        }
      }
      
      // Empty lines
      if (!line.trim()) {
        return <div key={idx} className="h-2" />;
      }
      
      // Regular paragraphs
      return (
        <p key={idx} className="my-1.5 leading-relaxed">
          {formatInlineStyles(line)}
        </p>
      );
    });
  };

  const formatInlineStyles = (text: string) => {
    // Handle **bold** text
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const sections = parseSections(editedNote);

  // Group sections by level for proper nesting
  const groupedSections: { main: NoteSection; subs: NoteSection[] }[] = [];
  let currentMain: NoteSection | null = null;
  let currentSubs: NoteSection[] = [];

  sections.forEach(section => {
    if (section.level === 2) { // ## header - main section
      if (currentMain) {
        groupedSections.push({ main: currentMain, subs: currentSubs });
      }
      currentMain = section;
      currentSubs = [];
    } else if (section.level === 3 && currentMain) { // ### header - subsection
      currentSubs.push(section);
    } else {
      // Level 1 or standalone - treat as main
      if (currentMain) {
        groupedSections.push({ main: currentMain, subs: currentSubs });
      }
      currentMain = section;
      currentSubs = [];
    }
  });

  // Don't forget the last group
  if (currentMain) {
    groupedSections.push({ main: currentMain, subs: currentSubs });
  }

  if (!editedNote || groupedSections.length === 0) {
    // If note exists but has no sections, show it as plain text with a warning
    if (editedNote && editedNote.trim().length > 0) {
      return (
        <Card>
          <CardContent className="p-6">
            <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold">
                ⚠️ Note is displaying in plain text mode (no markdown headers detected)
              </p>
            </div>
            <div className="whitespace-pre-wrap text-sm">
              {editedNote}
            </div>
          </CardContent>
        </Card>
      );
    }
    
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">No note content available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Accordion type="multiple" defaultValue={groupedSections.map(g => g.main.id)} className="w-full space-y-2">
        {groupedSections.map(({ main, subs }) => (
          <AccordionItem key={main.id} value={main.id} className="border rounded-lg">
            <AccordionTrigger className="px-6 py-4 hover:bg-accent/50 rounded-t-lg">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <span className="text-lg font-semibold">{main.title}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 py-4 bg-card">
              {subs.length > 0 ? (
                // Has subsections - render them in a nested accordion
                <Accordion type="multiple" defaultValue={subs.map(s => s.id)} className="space-y-2">
                  {subs.map(sub => (
                    <AccordionItem key={sub.id} value={sub.id} className="border-l-2 border-primary/30 pl-4">
                      <AccordionTrigger className="py-2 text-base font-medium hover:text-primary">
                        {sub.title}
                      </AccordionTrigger>
                      <AccordionContent className="pt-2">
                        <div className="prose prose-sm max-w-none">
                          {renderTextWithPlaceholders(sub.content, sub.id)}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                // No subsections - render main content directly
                <div className="prose prose-sm max-w-none">
                  {renderTextWithPlaceholders(main.content, main.id)}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
