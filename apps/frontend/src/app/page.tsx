'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Terminal, LayoutPanelLeft, Code2 } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function AIWorkspace() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Olá, Diego! Sou a IA da sua Fábrica de Software. Me diga: o que vamos construir hoje? Você pode me pedir para criar um novo projeto (ex: "Crie um painel admin em Next.js e NestJS") ou pedir para eu analisar uma pasta local.',
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [projectName, setProjectName] = useState('Novo Projeto');
  const [currentStack, setCurrentStack] = useState('stack-default-id');
  const [generatedCode, setGeneratedCode] = useState('// O código gerado pela IA aparecerá aqui...\n// Aguardando instruções.');

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // Faz a chamada real para o backend NestJS
      const response = await fetch('http://localhost:3001/projects/new', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientId: 'default-client-id', // Pode ser dinâmico no futuro
          name: projectName,
          prompt: input,
          stackId: currentStack,
        }),
      });

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Projeto "${data.name}" criado com sucesso (Status: ${data.status}). A tarefa de arquitetura (Task ID: ${data.tasks?.[0]?.id || 'em background'}) foi enviada para o orquestrador local. Estou gerando a estrutura e o código inicial para você.`,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setGeneratedCode(`// Estrutura Base Gerada para: ${projectName}\n// Stack: ${currentStack}\n\n// TODO: Implementar lógica gerada pela IA...`);

    } catch (error) {
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Ops! Falha ao conectar com o servidor local (Backend NestJS). Verifique se ele está rodando na porta 3000.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen bg-neutral-100 overflow-hidden">
      {/* Sidebar - Histórico e Projetos (Simplificada) */}
      <div className="w-64 bg-slate-900 text-white p-4 flex flex-col hidden md:flex">
        <div className="flex items-center gap-2 mb-8">
          <LayoutPanelLeft className="w-6 h-6 text-blue-400" />
          <h1 className="text-xl font-bold tracking-tight">Fábrica IA</h1>
        </div>

        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Configuração Atual</div>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-slate-300 block mb-1">Nome do App</label>
            <Input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <label className="text-sm text-slate-300 block mb-1">Stack de Destino</label>
            <select
              className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={currentStack}
              onChange={(e) => setCurrentStack(e.target.value)}
            >
              <option value="next-nest-pg">Next.js + NestJS + PG</option>
              <option value="python-fastapi">Python + FastAPI</option>
              <option value="existing-project">Analisar Projeto Existente (Agente Local)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area (Chat + Preview) */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Header */}
        <header className="h-14 bg-white border-b flex items-center px-6 justify-between">
          <h2 className="font-semibold text-slate-800">Workspace Interativo</h2>
          <div className="flex items-center gap-2 text-sm text-slate-500">
             <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
             Agente Local Conectado
          </div>
        </header>

        {/* Central Split Layout */}
        <div className="flex-1 flex flex-row overflow-hidden">

          {/* Chat Interface (Left) */}
          <div className="w-1/3 min-w-[350px] bg-white border-r flex flex-col">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-6">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className="text-xs text-slate-400 mb-1">{msg.role === 'user' ? 'Você' : 'IA Fábrica'}</div>
                    <div className={`p-3 rounded-lg max-w-[85%] text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none border'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex flex-col items-start">
                    <div className="text-xs text-slate-400 mb-1">IA Fábrica</div>
                    <div className="p-3 rounded-lg bg-slate-100 text-slate-500 rounded-tl-none border text-sm flex gap-1">
                      <span className="animate-bounce">.</span><span className="animate-bounce delay-100">.</span><span className="animate-bounce delay-200">.</span>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t bg-slate-50">
              <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2">
                <Textarea
                  placeholder="Descreva o que deseja construir ou alterar..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="min-h-[80px] resize-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <Button type="submit" size="icon" className="h-auto w-12" disabled={isTyping || !input.trim()}>
                  <Send className="w-5 h-5" />
                </Button>
              </form>
              <p className="text-xs text-slate-400 mt-2 text-center">A IA gerará a arquitetura no backend e enviará os arquivos para sua pasta local via Agente.</p>
            </div>
          </div>

          {/* Preview / Code Editor Interface (Right) */}
          <div className="flex-1 bg-[#1e1e1e] flex flex-col">
             <Tabs defaultValue="code" className="flex-1 flex flex-col">
              <div className="h-12 bg-[#2d2d2d] border-b border-[#3d3d3d] px-4 flex items-center justify-between">
                <TabsList className="bg-[#1e1e1e] text-slate-400">
                  <TabsTrigger value="code" className="data-[state=active]:bg-[#3d3d3d] data-[state=active]:text-white"><Code2 className="w-4 h-4 mr-2"/> Código Fonte</TabsTrigger>
                  <TabsTrigger value="preview" className="data-[state=active]:bg-[#3d3d3d] data-[state=active]:text-white"><LayoutPanelLeft className="w-4 h-4 mr-2"/> Visualização (Preview)</TabsTrigger>
                  <TabsTrigger value="terminal" className="data-[state=active]:bg-[#3d3d3d] data-[state=active]:text-white"><Terminal className="w-4 h-4 mr-2"/> Terminal Local</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="code" className="flex-1 p-0 m-0 border-none outline-none overflow-auto">
                <pre className="p-6 font-mono text-sm text-green-400">
                  {generatedCode}
                </pre>
              </TabsContent>

              <TabsContent value="preview" className="flex-1 flex items-center justify-center p-6 text-slate-400">
                <div className="text-center">
                  <LayoutPanelLeft className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>A visualização do UI component gerado aparecerá aqui.</p>
                  <p className="text-sm mt-2 opacity-50">(Requer compilação do lado do cliente)</p>
                </div>
              </TabsContent>

              <TabsContent value="terminal" className="flex-1 p-6 font-mono text-sm text-slate-300">
                <p>Output do Agente Desktop (Electron):</p>
                <div className="mt-4 opacity-50">
                  <p>$ Aguardando execução de tarefas...</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
