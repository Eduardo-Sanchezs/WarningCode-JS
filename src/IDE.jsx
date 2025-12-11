import { useState, useRef, useEffect } from "react";
import Editor from "@monaco-editor/react";

// --- IMPORTACIONES DE LÓGICA (Asegúrate de que estas rutas sean correctas) ---
import { analyzeLexicalSyntactic } from "./lexer-parser.js";
import { analyzeSemantics } from "./semantic-analyzer.js";
import { QuadrupleGenerator } from "./intermediate-gen.js";
import { optimizeCode } from "./optimizer.js";
import { executeSafeCode } from "./executor.js";

// --- IMPORTACIONES DE ICONOS ---
import {
  Play,
  RotateCcw,
  FolderOpen,
  Search,
  GitBranch,
  Settings,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  Terminal,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  FileJson,
  X,
  FileCode,
  Plus,
  Save,
  Copy,
  Scissors,
  Clipboard,
  Bug,
  FilePlus,
  Trash2,
  Info,
  Edit3,
  Circle,
  Command,
  Menu,
} from "lucide-react";

function IDE() {
  // ==========================================
  // 1. GESTIÓN DE ESTADO Y LÓGICA
  // ==========================================

  // --- Archivos ---
  const [files, setFiles] = useState([
    {
      id: 1,
      name: "main.js",
      language: "javascript",
      content: `function sistema() {\n  return "Hello World!";\n}\n\nconsole.log(sistema());`,
      isDirty: false,
    },
  ]);
  const [activeFileIndex, setActiveFileIndex] = useState(0);

  // --- Interfaz ---
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [activeMenu, setActiveMenu] = useState(null);
  const [bottomTab, setBottomTab] = useState("terminal");
  const [contextMenu, setContextMenu] = useState(null);
  const [renamingFileId, setRenamingId] = useState(null);
  const [tempName, setTempName] = useState("");
  const [cursorPosition, setCursorPosition] = useState({ ln: 1, col: 1 });

  // --- Compilador/Terminal ---
  const [terminalOutput, setTerminalOutput] = useState([
    "WarningCode - JS Compiler v3214.986.57 ",
  ]);
  const [terminalInput, setTerminalInput] = useState("");
  const [problems, setProblems] = useState([]);
  const [outputLog, setOutputLog] = useState([]);
  const [debugLog, setDebugLog] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStats, setAnalysisStats] = useState(null);

  // --- Refs ---
  const fileInputRef = useRef(null);
  const editorRef = useRef(null);
  const terminalRef = useRef(null);

  // --- Efectos ---
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarVisible(false);
      else setSidebarVisible(true);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ==========================================
  // 2. FUNCIONES DEL COMPILADOR
  // ==========================================

  const executeCompilation = async (fileObj) => {
    setIsAnalyzing(true);
    const code = fileObj.content;

    setProblems([]);
    setDebugLog([]);
    setOutputLog((prev) => [...prev, `[Running] node "${fileObj.name}"`]);

    try {
      // 1. Lexer & Parser
      const lexSyntax = analyzeLexicalSyntactic(code);
      let semErrors = 0;
      let newProblems = [];

      if (lexSyntax.lexicalErrors > 0)
        newProblems.push({
          line: 1,
          message: "Errores Léxicos",
          type: "error",
        });
      if (lexSyntax.syntaxErrors > 0)
        newProblems.push({
          line: 1,
          message: "Errores Sintácticos",
          type: "error",
        });

      if (lexSyntax.ast) {
        // 2. Semántica
        const semResult = analyzeSemantics(lexSyntax.ast);
        semErrors = semResult.errorCount;
        if (semErrors > 0)
          newProblems.push({
            line: 1,
            message: "Errores Semánticos",
            type: "error",
          });

        if (lexSyntax.syntaxErrors === 0) {
          // 3. Generación de Código Intermedio
          const gen = new QuadrupleGenerator();
          const quads = gen.generate(lexSyntax.ast);

          // 4. Optimización
          optimizeCode(quads);
          setDebugLog([
            `Target: ${fileObj.name}`,
            "Optimization: Done",
            ...quads.map((q) => JSON.stringify(q)),
          ]);

          // 5. Ejecución
          const logs = executeSafeCode(code); // Nota: executeSafeCode suele usar eval() o new Function() simulado
          setOutputLog((prev) => [...prev, `[Done] exited with code=0`]);
          return { success: true, logs: logs };
        } else {
          setOutputLog((prev) => [...prev, `[Done] exited with code=1`]);
          return { success: false, logs: ["❌ Build Failed: Syntax Error"] };
        }
      } else {
        return {
          success: false,
          logs: ["❌ Fatal Error: Could not parse AST"],
        };
      }

      setProblems(newProblems);
      setAnalysisStats({
        errors: (lexSyntax.syntaxErrors || 0) + semErrors,
        warnings: 0,
        lines: code.split("\n").length,
      });
    } catch (err) {
      return { success: false, logs: [`Stack Trace: ${err.message}`] };
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTerminalInput = async (e) => {
    if (e.key === "Enter") {
      const input = terminalInput.trim();
      setTerminalOutput((prev) => [...prev, `> ${input}`]);
      setTerminalInput("");

      if (!input) return;

      const args = input.split(" ");
      const cmd = args[0].toLowerCase();
      const param = args[1];

      switch (cmd) {
        case "help":
          setTerminalOutput((prev) => [
            ...prev,
            "Commands: node, ls, cat, clear, echo",
          ]);
          break;
        case "cls":
        case "clear":
          setTerminalOutput([]);
          break;
        case "ls":
        case "dir":
          setTerminalOutput((prev) => [
            ...prev,
            ...files.map((f) => `${f.name}  ${f.isDirty ? "*" : ""}`),
          ]);
          break;
        case "cat":
          if (!param)
            setTerminalOutput((prev) => [...prev, "Error: missing filename"]);
          else {
            const f = files.find((file) => file.name === param);
            if (f)
              setTerminalOutput((prev) => [...prev, ...f.content.split("\n")]);
            else setTerminalOutput((prev) => [...prev, `File not found`]);
          }
          break;
        case "node":
          const target = param
            ? files.find((f) => f.name === param)
            : files[activeFileIndex];
          if (target) {
            const res = await executeCompilation(target);
            setTerminalOutput((prev) => [
              ...prev,
              ...res.logs.map((l) => l.replace("> ", "")),
              "",
            ]);
            if (!res.success) setBottomTab("problems");
          } else
            setTerminalOutput((prev) => [...prev, `Error: Module not found`]);
          break;
        default:
          setTerminalOutput((prev) => [...prev, `'${cmd}' unknown command.`]);
      }
      setTimeout(() => {
        if (terminalRef.current)
          terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }, 50);
    }
  };

  // ==========================================
  // 3. GESTIÓN DE ARCHIVOS Y UI
  // ==========================================

  const handleContextMenu = (e, index) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, fileIndex: index });
  };

  const startRenaming = (e) => {
    e.stopPropagation();
    const fileToRename = files[contextMenu.fileIndex];
    setRenamingId(fileToRename.id);
    setTempName(fileToRename.name);
    setContextMenu(null);
  };

  const saveRename = () => {
    if (tempName.trim()) {
      const updatedFiles = [...files];
      const target = updatedFiles.find((f) => f.id === renamingFileId);
      if (target) {
        target.name = tempName;
        target.language = tempName.endsWith(".json") ? "json" : "javascript";
        setFiles(updatedFiles);
      }
    }
    setRenamingId(null);
  };

  const handleNewFile = () => {
    const newId = Date.now();
    const newFile = {
      id: newId,
      name: "Untitled.js",
      language: "javascript",
      content: "// New File\n",
      isDirty: true,
    };
    setFiles([...files, newFile]);
    setActiveFileIndex(files.length);
    setRenamingId(newId);
    setTempName("Untitled.js");
    setActiveMenu(null);
    if (isMobile) setSidebarVisible(false);
  };

  const handleEditorChange = (value) => {
    const updatedFiles = [...files];
    updatedFiles[activeFileIndex].content = value || "";
    updatedFiles[activeFileIndex].isDirty = true;
    setFiles(updatedFiles);
  };

  const handleSave = () => {
    const updatedFiles = [...files];
    updatedFiles[activeFileIndex].isDirty = false;
    setFiles(updatedFiles);
    setOutputLog((prev) => [...prev, `[Saved] ${files[activeFileIndex].name}`]);
    setActiveMenu(null);
  };

  const handleCloseFile = (e, index) => {
    if (e) e.stopPropagation();
    if (files.length === 1) {
      setFiles([
        { ...files[0], content: "", name: "Untitled-1.js", isDirty: false },
      ]);
      return;
    }
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    if (index === activeFileIndex) setActiveFileIndex(0);
    else if (index < activeFileIndex) setActiveFileIndex(activeFileIndex - 1);
  };

  const handleDeleteFile = () => {
    if (contextMenu) {
      handleCloseFile(null, contextMenu.fileIndex);
      setContextMenu(null);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFiles([
          ...files,
          {
            id: Date.now(),
            name: file.name,
            language: file.name.endsWith(".json") ? "json" : "javascript",
            content: reader.result,
            isDirty: false,
          },
        ]);
        setActiveFileIndex(files.length);
      };
      reader.readAsText(file);
    }
  };

  const runActiveFile = () => {
    executeCompilation(files[activeFileIndex]).then((res) => {
      setTerminalOutput((prev) => [
        ...prev,
        ...res.logs.map((l) => l.replace("> ", "")),
        "",
      ]);
      if (!res.success) setBottomTab("problems");
    });
  };

  // --- Helpers UI (Estilizados para Tema Claro) ---
  const DropdownMenu = ({ type, children }) =>
    activeMenu !== type ? null : (
      <div className="absolute top-7 left-0 bg-white border border-gray-200 shadow-xl rounded-md z-50 min-w-[200px] py-1">
        {children}
      </div>
    );

  const MenuItem = ({ label, shortcut, icon: Icon, onClick }) => (
    <div
      className="px-3 py-1.5 flex items-center justify-between text-xs cursor-pointer hover:bg-gray-100 text-gray-700"
      onClick={(e) => {
        e.stopPropagation();
        onClick && onClick();
        setActiveMenu(null);
      }}
    >
      <div className="flex items-center gap-2">
        {Icon && <Icon size={14} className="text-gray-500" />}
        <span>{label}</span>
      </div>
      {shortcut && (
        <span className="text-gray-400 text-[10px] ml-4">{shortcut}</span>
      )}
    </div>
  );

  // ==========================================
  // 4. RENDERIZADO (NUEVO DISEÑO INTEGRADO)
  // ==========================================

  return (
    <div
      className="h-screen w-screen bg-gray-50 text-gray-800 flex flex-col font-sans overflow-hidden select-none"
      onClick={() => {
        setActiveMenu(null);
        setContextMenu(null);
      }}
    >
      {/* 1. TITLE BAR (Claro) */}
      <div className="h-10 md:h-12 bg-white flex items-center justify-between px-2 md:px-4 text-xs border-b border-gray-200 flex-shrink-0 shadow-sm z-30">
        <div className="flex items-center gap-3 md:gap-4 h-full">
          {/* Botón Menu Móvil */}
          <button
            className="md:hidden p-1 hover:bg-gray-100 rounded text-gray-600"
            onClick={() => setSidebarVisible(!sidebarVisible)}
          >
            <Menu size={18} />
          </button>

          {/* LOGO / NOMBRE DEL COMPILADOR */}
          <div className="flex items-center gap-2 mr-2 select-none">
            <span className="text-sm md:text-base font-extrabold text-gray-800 tracking-tight">
              ⚠️WarningCode
            </span>
          </div>

          {/* Menú Desktop */}
          <ul className="hidden md:flex h-full text-gray-700 font-medium">
            <li
              className={`relative px-3 flex items-center hover:bg-gray-100 cursor-pointer transition-colors ${
                activeMenu === "file" ? "bg-gray-100 text-blue-600" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setActiveMenu("file");
              }}
            >
              File
              <DropdownMenu type="file">
                <MenuItem
                  label="New File"
                  shortcut="Ctrl+N"
                  icon={FilePlus}
                  onClick={handleNewFile}
                />
                <MenuItem
                  label="Open File..."
                  shortcut="Ctrl+O"
                  icon={FolderOpen}
                  onClick={() => fileInputRef.current.click()}
                />
                <div className="h-[1px] bg-gray-200 my-1 mx-2"></div>
                <MenuItem
                  label="Save"
                  shortcut="Ctrl+S"
                  icon={Save}
                  onClick={handleSave}
                />
              </DropdownMenu>
            </li>
            <li
              className={`relative px-3 flex items-center hover:bg-gray-100 cursor-pointer transition-colors ${
                activeMenu === "run" ? "bg-gray-100 text-blue-600" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setActiveMenu("run");
              }}
            >
              Run
              <DropdownMenu type="run">
                <MenuItem
                  label="Run Without Debugging"
                  shortcut="Ctrl+F5"
                  icon={Play}
                  onClick={runActiveFile}
                />
              </DropdownMenu>
            </li>
          </ul>
        </div>

        {/* Nombre del archivo actual (Centro/Derecha) */}
        <div className="font-semibold text-gray-500 text-xs truncate max-w-[150px] md:max-w-none flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
          <FileCode size={12} className="text-blue-500" />
          {files[activeFileIndex].name}
        </div>

        <div className="flex gap-2">
          {/* Decoración de ventana estilo macOS pero sutil */}
          <Circle size={10} className="text-gray-300 fill-blue-400" />
          <Circle size={10} className="text-gray-300 fill-blue-400" />
          <Circle size={10} className="text-gray-300 fill-blue-400" />
        </div>
      </div>

      {/* 2. WORKSPACE (Reorganizado: Editor Izq | Sidebar Der | Activity Der) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* A. EDITOR AREA (Ahora está primero en el flujo para quedar a la izquierda) */}
        <div className="flex-1 flex flex-col bg-white min-w-0">
          {/* TABS (Diseño claro) */}
          <div className="h-10 bg-gray-50 flex items-center overflow-x-auto custom-scrollbar border-b border-gray-200 flex-shrink-0 pt-1 px-1 gap-1">
            {files.map((file, index) => (
              <div
                key={file.id}
                onClick={() => setActiveFileIndex(index)}
                className={`h-full px-4 min-w-[120px] max-w-[200px] flex items-center gap-2 text-xs cursor-pointer rounded-t-md border-t border-l border-r border-transparent group whitespace-nowrap transition-all ${
                  activeFileIndex === index
                    ? "bg-white text-blue-600 border-gray-200 font-medium shadow-sm translate-y-[1px]"
                    : "bg-transparent text-gray-500 hover:bg-gray-200"
                }`}
              >
                <FileJson
                  size={14}
                  className={
                    activeFileIndex === index
                      ? "text-blue-500"
                      : "text-gray-400"
                  }
                />
                <span
                  className={`truncate flex-1 ${
                    file.isDirty ? "italic font-semibold" : ""
                  }`}
                >
                  {file.name}
                </span>
                {file.isDirty ? (
                  <div className="w-2 h-2 rounded-full bg-orange-400 group-hover:hidden min-w-[8px]"></div>
                ) : null}
                <X
                  size={14}
                  className={`hover:bg-gray-300 text-gray-400 hover:text-red-500 rounded p-0.5 transition-colors ${
                    file.isDirty ? "hidden group-hover:block" : ""
                  }`}
                  onClick={(e) => handleCloseFile(e, index)}
                />
              </div>
            ))}
            <div
              onClick={handleNewFile}
              className="px-2 h-8 w-8 ml-1 flex items-center justify-center hover:bg-gray-200 rounded-md cursor-pointer text-gray-500 transition-colors"
            >
              <Plus size={18} />
            </div>

            <div className="ml-auto mr-4">
              <button
                onClick={runActiveFile}
                className="flex items-center gap-2 px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-full text-xs font-bold transition-all shadow-sm"
              >
                {isAnalyzing ? (
                  <RotateCcw className="animate-spin" size={12} />
                ) : (
                  <Play size={12} />
                )}
                <span className="hidden md:inline">RUN</span>
              </button>
            </div>
          </div>

          {/* MONACO EDITOR (Tema Light) */}
          <div className="flex-1 relative min-h-0 bg-white">
            <Editor
              height="100%"
              language="javascript"
              value={files[activeFileIndex].content}
              onChange={handleEditorChange}
              theme="light"
              options={{
                fontSize: isMobile ? 12 : 14,
                fontFamily: "'Fira Code', 'Consolas', monospace",
                minimap: { enabled: !isMobile },
                automaticLayout: true,
                wordWrap: "on",
                lineNumbers: "on",
                renderLineHighlight: "all",
                scrollBeyondLastLine: false,
                scrollbar: {
                  vertical: "visible",
                  horizontal: "visible",
                  useShadows: false,
                  verticalScrollbarSize: 10,
                },
              }}
              onMount={(editor) => {
                editorRef.current = editor;
                editor.onDidChangeCursorPosition((e) =>
                  setCursorPosition({
                    ln: e.position.lineNumber,
                    col: e.position.column,
                  })
                );
              }}
            />
          </div>

          {/* TERMINAL PANEL (Diseño Claro) */}
          <div
            className={`bg-white border-t border-gray-200 flex flex-col transition-all shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] ${
              isMobile ? "h-[40%]" : "h-[30%]"
            }`}
          >
            <div className="h-9 flex items-center px-4 gap-6 text-[10px] md:text-xs font-bold text-gray-400 border-b border-gray-100 overflow-x-auto whitespace-nowrap flex-shrink-0 bg-gray-50">
              <span
                onClick={() => setBottomTab("problems")}
                className={`cursor-pointer hover:text-blue-600 transition-colors flex gap-1 items-center h-full border-b-2 ${
                  bottomTab === "problems"
                    ? "text-blue-600 border-blue-500"
                    : "border-transparent"
                }`}
              >
                PROBLEMS{" "}
                {problems.length > 0 && (
                  <span className="bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full text-[9px]">
                    {problems.length}
                  </span>
                )}
              </span>
              <span
                onClick={() => setBottomTab("output")}
                className={`cursor-pointer hover:text-blue-600 transition-colors h-full flex items-center border-b-2 ${
                  bottomTab === "output"
                    ? "text-blue-600 border-blue-500"
                    : "border-transparent"
                }`}
              >
                OUTPUT
              </span>
              <span
                onClick={() => setBottomTab("terminal")}
                className={`cursor-pointer hover:text-blue-600 transition-colors h-full flex items-center border-b-2 ${
                  bottomTab === "terminal"
                    ? "text-blue-600 border-blue-500"
                    : "border-transparent"
                }`}
              >
                TERMINAL
              </span>
              <span
                onClick={() => setBottomTab("debug")}
                className={`cursor-pointer hover:text-blue-600 transition-colors h-full flex items-center border-b-2 ${
                  bottomTab === "debug"
                    ? "text-blue-600 border-blue-500"
                    : "border-transparent"
                }`}
              >
                DEBUG
              </span>

              <div className="ml-auto flex gap-3 text-gray-400">
                <button
                  onClick={() => setTerminalOutput([])}
                  className="hover:text-red-500 transition-colors"
                  title="Clear Console"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="flex-1 p-0 overflow-hidden bg-white font-mono text-xs md:text-sm text-gray-700">
              {bottomTab === "problems" && (
                <div className="h-full overflow-auto p-2">
                  {problems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-2">
                      <CheckCircle2 size={32} />
                      <span>No problems detected.</span>
                    </div>
                  ) : (
                    problems.map((prob, i) => (
                      <div
                        key={i}
                        className="flex gap-2 hover:bg-red-50 p-2 rounded cursor-pointer border-b border-gray-50"
                      >
                        <XCircle
                          size={16}
                          className="text-red-500 mt-0.5 shrink-0"
                        />
                        <div>
                          <span className="text-gray-800 font-medium">
                            {prob.message}
                          </span>
                          <span className="text-gray-400 text-[10px] ml-2 block md:inline">
                            [{files[activeFileIndex].name} Ln {prob.line}]
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
              {bottomTab === "terminal" && (
                <div
                  className="h-full overflow-auto p-3 custom-scrollbar bg-gray-50"
                  ref={terminalRef}
                  onClick={() => document.getElementById("term-input")?.focus()}
                >
                  {terminalOutput.map((l, i) => (
                    <div
                      key={i}
                      className="mb-1 text-gray-700 break-all font-medium"
                    >
                      {l}
                    </div>
                  ))}
                  <div className="flex gap-2 items-center mt-2">
                    <span className="text-blue-600 font-bold text-xs pt-0.5 shrink-0 select-none">
                      C:\\Warning\\Projects\\JavaScript{">"}
                    </span>
                    <input
                      id="term-input"
                      className="bg-transparent border-none outline-none text-gray-800 font-bold flex-1 min-w-[50px] text-xs md:text-sm h-5"
                      value={terminalInput}
                      onChange={(e) => setTerminalInput(e.target.value)}
                      onKeyDown={handleTerminalInput}
                      autoComplete="off"
                      autoFocus
                    />
                  </div>
                </div>
              )}
              {bottomTab === "output" && (
                <div className="h-full overflow-auto p-4 text-gray-600 text-xs custom-scrollbar leading-relaxed">
                  {outputLog.map((l, i) => (
                    <div key={i} className="border-b border-gray-50 py-0.5">
                      {l}
                    </div>
                  ))}
                </div>
              )}
              {bottomTab === "debug" && (
                <div className="h-full overflow-auto p-4 text-purple-700 text-xs custom-scrollbar bg-purple-50/30">
                  {debugLog.map((l, i) => (
                    <div key={i} className="font-mono">
                      {l}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* B. SIDEBAR (AHORA A LA DERECHA) */}
        <div
          className={`
            bg-gray-50 flex flex-col border-l border-gray-200 transition-all duration-300 z-20
            ${
              isMobile
                ? "absolute top-0 bottom-0 right-0 shadow-[-10px_0_20px_rgba(0,0,0,0.1)]"
                : "relative"
            }
            ${
              sidebarVisible
                ? "w-60 opacity-100 translate-x-0"
                : "w-0 opacity-0 translate-x-full md:translate-x-0 md:w-0 overflow-hidden"
            }
          `}
        >
          <div className="h-9 px-4 flex items-center justify-between text-xs font-bold text-gray-500 uppercase flex-shrink-0 bg-gray-100 border-b border-gray-200">
            <span>Explorer</span>
            <MoreHorizontal
              size={14}
              className="cursor-pointer hover:text-gray-800"
            />
          </div>

          <div className="mt-1 flex-1 overflow-y-auto">
            <div className="px-3 py-2 flex items-center gap-1 text-[10px] font-bold text-blue-600 cursor-pointer">
              <ChevronDown size={12} /> <span>PROJECT FILES</span>
            </div>
            {files.map((file, index) => (
              <div
                key={file.id}
                onClick={() => {
                  setActiveFileIndex(index);
                  if (isMobile) setSidebarVisible(false);
                }}
                onContextMenu={(e) => handleContextMenu(e, index)}
                className={`pl-6 py-2 flex items-center gap-2 text-xs cursor-pointer border-r-[3px] transition-colors ${
                  activeFileIndex === index
                    ? "bg-white text-blue-600 border-blue-500 font-medium shadow-sm"
                    : "border-transparent text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                }`}
              >
                <FileJson
                  size={14}
                  className={
                    activeFileIndex === index
                      ? "text-blue-500"
                      : "text-gray-400"
                  }
                />
                {renamingFileId === file.id ? (
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onBlur={saveRename}
                    onKeyDown={(e) => e.key === "Enter" && saveRename()}
                    autoFocus
                    className="bg-white text-gray-800 border border-blue-400 rounded outline-none h-6 w-full px-1 shadow-sm"
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className="truncate flex-1">
                    {file.name} {file.isDirty && "*"}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* BACKDROP MÓVIL */}
        {isMobile && sidebarVisible && (
          <div
            className="absolute inset-0 bg-black/20 z-10 backdrop-blur-[1px]"
            onClick={() => setSidebarVisible(false)}
          ></div>
        )}

        {/* C. ACTIVITY BAR (DERECHA EXTREMA) */}
        <div className="hidden md:flex w-12 bg-white flex-col items-center py-4 gap-4 border-l border-gray-200 z-10 flex-shrink-0 shadow-sm">
          <div
            title="Toggle Explorer"
            onClick={() => setSidebarVisible(!sidebarVisible)}
            className={`p-2 rounded-lg cursor-pointer transition-all ${
              sidebarVisible
                ? "bg-blue-50 text-blue-600"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <FolderOpen size={20} />
          </div>
        </div>
      </div>

      {/* 4. STATUS BAR (Azul sólido) */}
      <div className="h-6 bg-blue-600 flex items-center justify-between px-3 text-[10px] md:text-[11px] text-white z-50 flex-shrink-0 shadow-inner">
        <div className="flex items-center gap-4">
          <div
            className="flex items-center gap-2 cursor-pointer hover:text-blue-200 transition-colors"
            onClick={() => setBottomTab("problems")}
          >
            <span className="flex items-center gap-1">
              <XCircle size={11} /> {analysisStats?.errors || 0}
            </span>
            <span className="flex items-center gap-1">
              <AlertTriangle size={11} /> {analysisStats?.warnings || 0}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 opacity-90">
          {isAnalyzing && (
            <span className="flex items-center gap-1 animate-pulse">
              <RotateCcw size={10} className="animate-spin" /> Compiling...
            </span>
          )}
          <span className="hidden md:inline">
            Ln {cursorPosition.ln}, Col {cursorPosition.col}
          </span>
          <span className="font-mono bg-blue-700 px-1.5 rounded">
            {files[activeFileIndex].language === "javascript"
              ? "JavaScript"
              : "JSON"}
          </span>
        </div>
      </div>

      {/* CONTEXT MENU (Tema Claro) */}
      {contextMenu && (
        <div
          className="fixed bg-white border border-gray-200 shadow-2xl py-1 rounded-md z-[100] min-w-[160px] text-xs text-gray-700"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="px-3 py-2 hover:bg-blue-50 hover:text-blue-600 cursor-pointer flex items-center gap-2"
            onClick={startRenaming}
          >
            <Edit3 size={12} /> Rename
          </div>
          <div
            className="px-3 py-2 hover:bg-blue-50 hover:text-blue-600 cursor-pointer flex items-center gap-2"
            onClick={() => {
              alert("Copied path!");
              setContextMenu(null);
            }}
          >
            <Copy size={12} /> Copy Path
          </div>
          <div className="h-[1px] bg-gray-100 my-1 mx-2"></div>
          <div
            className="px-3 py-2 hover:bg-red-50 hover:text-red-600 cursor-pointer text-red-500 flex items-center gap-2"
            onClick={handleDeleteFile}
          >
            <Trash2 size={12} /> Delete
          </div>
        </div>
      )}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileUpload}
        accept=".js,.txt"
      />
    </div>
  );
}

export default IDE;
