// components/DialogueSystem/DialogueEditor.tsx - VN-style dialogue branching editor

import React, { FC, useState } from 'react';

interface DialogueNode {
  id: string;
  character: string;
  text: string;
  choices?: DialogueChoice[];
  nextNodeId?: string;
  spritePosition?: 'left' | 'center' | 'right';
}

interface DialogueChoice {
  id: string;
  text: string;
  nextNodeId: string;
}

interface DialogueScene {
  id: string;
  title: string;
  nodes: DialogueNode[];
  startNodeId: string;
}

const DialogueEditor: FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [scenes, setScenes] = useState<DialogueScene[]>([
    {
      id: 'scene1',
      title: 'The Tavern Meeting',
      startNodeId: 'node1',
      nodes: [
        {
          id: 'node1',
          character: 'Innkeeper',
          text: 'Welcome, adventurer! What brings you to my humble tavern?',
          spritePosition: 'center',
          choices: [
            { id: 'choice1', text: 'I seek rumors of treasure...', nextNodeId: 'node2' },
            { id: 'choice2', text: 'I need a drink!', nextNodeId: 'node3' },
          ],
        },
        {
          id: 'node2',
          character: 'Innkeeper',
          text: 'Ah, treasure hunter! I know of a cursed temple to the north...',
          spritePosition: 'center',
          nextNodeId: 'node4',
        },
        {
          id: 'node3',
          character: 'Innkeeper',
          text: 'Ha! A creature after my own heart! *slides mug across bar*',
          spritePosition: 'center',
          nextNodeId: 'node4',
        },
        {
          id: 'node4',
          character: 'Innkeeper',
          text: 'Safe travels, friend. May fortune smile upon you!',
          spritePosition: 'center',
        },
      ],
    },
  ]);

  const [selectedScene, setSelectedScene] = useState<string>('scene1');
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [newNodeText, setNewNodeText] = useState('');
  const [newNodeCharacter, setNewNodeCharacter] = useState('');

  const currentScene = scenes.find((s) => s.id === selectedScene);

  const handleAddNode = () => {
    if (!currentScene || !newNodeText.trim()) return;

    const newNode: DialogueNode = {
      id: `node${Date.now()}`,
      character: newNodeCharacter || 'Unknown',
      text: newNodeText,
      spritePosition: 'center',
    };

    setScenes((prev) =>
      prev.map((s) =>
        s.id === selectedScene ? { ...s, nodes: [...s.nodes, newNode] } : s
      )
    );

    setNewNodeText('');
    setNewNodeCharacter('');
  };

  const handleDeleteNode = (nodeId: string) => {
    setScenes((prev) =>
      prev.map((s) =>
        s.id === selectedScene
          ? { ...s, nodes: s.nodes.filter((n) => n.id !== nodeId) }
          : s
      )
    );
  };

  const handleUpdateNode = (nodeId: string, updates: Partial<DialogueNode>) => {
    setScenes((prev) =>
      prev.map((s) =>
        s.id === selectedScene
          ? {
              ...s,
              nodes: s.nodes.map((n) => (n.id === nodeId ? { ...n, ...updates } : n)),
            }
          : s
      )
    );
  };

  return (
    <div className="w-full h-full bg-[#00171f] rounded-lg overflow-hidden flex flex-col">
      <div className="bg-[#0f3460] border-b-2 border-[#e94560] p-3 flex justify-between items-center">
        <h2 className="text-xl font-bold text-[#e0e1dd]">📝 Dialogue Editor</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#c84c4c] hover:bg-red-700 text-white font-bold text-sm"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Left: Scene Selector & Node Tree */}
        <div className="w-64 bg-[#0f3460] border-2 border-[#e94560] rounded p-4 flex flex-col gap-4 overflow-y-auto">
          <div>
            <label className="block text-sm font-bold text-[#e0e1dd] mb-2">Scenes:</label>
            <select
              value={selectedScene}
              onChange={(e) => setSelectedScene(e.target.value)}
              className="w-full px-2 py-1 bg-[#1a1a2e] text-[#e0e1dd] border border-[#e94560] rounded"
            >
              {scenes.map((scene) => (
                <option key={scene.id} value={scene.id}>
                  {scene.title}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-[#e94560] pt-4">
            <h4 className="font-bold text-[#e0e1dd] mb-2">📍 Nodes</h4>
            <div className="space-y-1 max-h-96 overflow-y-auto">
              {currentScene?.nodes.map((node) => (
                <button
                  key={node.id}
                  onClick={() => setEditingNode(node.id)}
                  className={`w-full p-2 rounded text-xs text-left transition border ${
                    editingNode === node.id
                      ? 'bg-[#e94560] text-white border-[#e94560]'
                      : 'bg-[#1a1a2e] text-[#7ea8d8] border-[#1a1a2e] hover:border-[#e94560]'
                  }`}
                >
                  <span className="font-bold">{node.character}:</span>
                  <br />
                  <span className="text-xs opacity-75">{node.text.substring(0, 30)}...</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Node Editor */}
        <div className="flex-1 bg-[#0f3460] border-2 border-[#e94560] rounded p-4 flex flex-col gap-4 overflow-y-auto">
          {editingNode ? (
            <div className="space-y-4">
              {currentScene?.nodes
                .filter((n) => n.id === editingNode)
                .map((node) => (
                  <div key={node.id} className="space-y-4 bg-[#1a1a2e] p-4 rounded border border-[#e94560]">
                    <div>
                      <label className="block text-sm font-bold text-[#e0e1dd] mb-1">Character Name:</label>
                      <input
                        type="text"
                        value={node.character}
                        onChange={(e) =>
                          handleUpdateNode(node.id, { character: e.target.value })
                        }
                        className="w-full px-2 py-1 bg-[#0f3460] text-[#e0e1dd] border border-[#e94560] rounded"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-[#e0e1dd] mb-1">Dialogue Text:</label>
                      <textarea
                        value={node.text}
                        onChange={(e) => handleUpdateNode(node.id, { text: e.target.value })}
                        className="w-full px-2 py-1 bg-[#0f3460] text-[#e0e1dd] border border-[#e94560] rounded h-24 resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-[#e0e1dd] mb-1">Sprite Position:</label>
                      <select
                        value={node.spritePosition || 'center'}
                        onChange={(e) =>
                          handleUpdateNode(node.id, {
                            spritePosition: e.target.value as 'left' | 'center' | 'right',
                          })
                        }
                        className="w-full px-2 py-1 bg-[#0f3460] text-[#e0e1dd] border border-[#e94560] rounded"
                      >
                        <option value="left">⬅️ Left</option>
                        <option value="center">⬇️ Center</option>
                        <option value="right">➡️ Right</option>
                      </select>
                    </div>

                    {node.choices && node.choices.length > 0 && (
                      <div>
                        <label className="block text-sm font-bold text-[#e0e1dd] mb-2">Choices:</label>
                        <div className="space-y-2">
                          {node.choices.map((choice) => (
                            <div key={choice.id} className="bg-[#0f3460] p-2 rounded border border-[#00ff88]">
                              <p className="text-xs text-[#00ff88]">👉 {choice.text}</p>
                              <p className="text-xs text-[#7ea8d8]">→ Node: {choice.nextNodeId}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleDeleteNode(node.id)}
                        className="flex-1 px-3 py-2 bg-[#c84c4c] hover:bg-red-700 text-white font-bold text-sm rounded"
                      >
                        🗑️ Delete
                      </button>
                      <button
                        onClick={() => setEditingNode(null)}
                        className="flex-1 px-3 py-2 bg-[#00ff88] hover:bg-[#00cc6a] text-[#1a1a2e] font-bold text-sm rounded"
                      >
                        ✓ Done
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#e0e1dd]">➕ Add New Node</h3>

              <div>
                <label className="block text-sm font-bold text-[#e0e1dd] mb-1">Character Name:</label>
                <input
                  type="text"
                  value={newNodeCharacter}
                  onChange={(e) => setNewNodeCharacter(e.target.value)}
                  placeholder="e.g., Innkeeper, Knight, Merchant..."
                  className="w-full px-2 py-1 bg-[#1a1a2e] text-[#e0e1dd] border border-[#e94560] rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#e0e1dd] mb-1">Dialogue Text:</label>
                <textarea
                  value={newNodeText}
                  onChange={(e) => setNewNodeText(e.target.value)}
                  placeholder="What does this character say?"
                  className="w-full px-2 py-1 bg-[#1a1a2e] text-[#e0e1dd] border border-[#e94560] rounded h-32 resize-none"
                />
              </div>

              <button
                onClick={handleAddNode}
                className="w-full px-4 py-2 bg-[#00ff88] hover:bg-[#00cc6a] text-[#1a1a2e] font-bold rounded"
              >
                ✓ Add Node
              </button>

              <div className="bg-[#1a1a2e] p-3 rounded border border-[#e94560] text-xs text-[#7ea8d8]">
                💡 <strong>Tip:</strong> Click on nodes to edit them. Connect nodes together to create branching dialogues.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DialogueEditor;
