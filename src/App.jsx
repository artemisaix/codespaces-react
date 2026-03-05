import { useEffect, useMemo, useReducer, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const TOPICS = [
  'Introduccion IA, ML y KDD',
  'Python, Jupyter y datos',
  'Librerias de IA',
  'Arboles de decision',
  'Reglas y clasificadores',
  'Redes neuronales',
  'Deep Learning',
  'Clustering',
  'Sistemas de recomendacion',
  'Busqueda e incertidumbre',
];

const CONCEPT_REVIEW = {
  'Introduccion IA, ML y KDD':
    'IA es el marco amplio; ML es una subrama para aprender patrones desde datos. En KDD, primero se integra y transforma la informacion, luego se aplica mineria y finalmente se evalua la utilidad.',
  'Python, Jupyter y datos':
    'Jupyter combina celdas de codigo y texto para experimentar con trazabilidad. La carga de datasets puede hacerse por archivo, URL o nube montada, cuidando siempre limpieza y consistencia.',
  'Librerias de IA':
    'NumPy/SciPy aportan calculo cientifico; Scikit-learn modelado y metricas; Keras/TensorFlow arquitectura de redes. La eleccion correcta depende de la tarea y la evaluacion requerida.',
  'Arboles de decision':
    'Los arboles representan reglas de forma interpretable. En clasificacion, las hojas son categorias; en regresion, valores continuos. Random Forest mejora robustez al combinar varios arboles.',
  'Reglas y clasificadores':
    'Apriori genera item-sets y luego reglas de asociacion con soporte/confianza. PRISM crea reglas de clasificacion de manera secuencial hasta cubrir ejemplos positivos sin negativos.',
  'Redes neuronales':
    'Una red aprende ajustando pesos mediante retropropagacion del error. Es potente para relaciones no lineales, pero exige datos, ajuste de hiperparametros y control de sobreajuste.',
  'Deep Learning':
    'CNN extraen patrones espaciales con convoluciones y pooling; autoencoders comprimen y reconstruyen informacion. Regularizacion y validacion son claves para generalizar.',
  Clustering:
    'Clustering es no supervisado: agrupa por similitud sin etiquetas. En k-means, K define el numero de grupos y su inicializacion puede afectar el resultado final.',
  'Sistemas de recomendacion':
    'El filtrado colaborativo usa comportamiento de usuarios similares; el basado en contenido usa similitud entre items. Los hibridos combinan enfoques para mejorar cobertura y precision.',
  'Busqueda e incertidumbre':
    'La busqueda define estados, operadores y metas; A* usa heuristicas, profundidad no. En incertidumbre, Bayes y factores de certeza modelan evidencia parcial para apoyar decisiones.',
};

const QUESTION_BANK = [
  { id: 1, topic: TOPICS[0], difficulty: 'Basico', prompt: 'Que afirmacion describe mejor la relacion entre IA y Machine Learning?', options: ['Son campos sin interseccion', 'ML es una subrama de IA', 'IA es una tecncia dentro de ML', 'Son equivalentes en alcance'], answer: 1, explanation: 'En la asignatura se trabaja IA como marco general y ML como una subdisciplina orientada al aprendizaje desde datos.' },
  { id: 2, topic: TOPICS[0], difficulty: 'Basico', prompt: 'En un proceso KDD, la mineria de datos ocurre normalmente:', options: ['Antes de limpiar e integrar datos', 'Despues del preprocesamiento y transformacion', 'Como fase opcional sin orden', 'Solo al final de la evaluacion'], answer: 1, explanation: 'Primero se prepara la calidad del dato; luego se aplica mineria para extraer patrones utiles.' },
  { id: 3, topic: TOPICS[0], difficulty: 'Intermedio', prompt: 'Cuando hablamos de metricas en IA, cual es la postura correcta?', options: ['Una metrica universal sirve para toda tarea', 'Las metricas se usan solo en regresion', 'Cada tipo de problema requiere metricas especificas', 'No son necesarias si el dataset es grande'], answer: 2, explanation: 'Clasificacion y regresion miden desempeno con criterios distintos; por eso precision y RMSE no son intercambiables.' },
  { id: 4, topic: TOPICS[0], difficulty: 'Intermedio', prompt: 'Dentro de las necesidades minimas para experimentar con ML, que opcion es mas completa?', options: ['Solo un modelo preentrenado', 'Solo entorno de ejecucion', 'Solo datos actualizados', 'Modelo, entorno y dataset util'], answer: 3, explanation: 'La experimentacion exige los tres elementos: algoritmo, infraestructura y datos adecuados al objetivo.' },
  { id: 5, topic: TOPICS[0], difficulty: 'Avanzado', prompt: 'En terminos de validacion de sistemas inteligentes, el test de Turing se interpreta como:', options: ['Un metodo para medir tiempo de entrenamiento', 'Una comparacion de rendimiento cognitivo frente a humanos', 'Una metrica de exactitud en clasificacion', 'Un protocolo de limpieza de datos'], answer: 1, explanation: 'El enfoque se centra en comparar comportamientos inteligentes frente a evaluadores humanos.' },

  { id: 6, topic: TOPICS[1], difficulty: 'Basico', prompt: 'En Jupyter Notebook se pueden mezclar celdas de texto y celdas de codigo?', options: ['Si, es parte del flujo habitual', 'No, solo acepta codigo Python', 'Solo si se instala TensorFlow', 'Solo en modo colaborativo'], answer: 0, explanation: 'Jupyter integra narracion y ejecucion, lo cual facilita documentar experimentos reproducibles.' },
  { id: 7, topic: TOPICS[1], difficulty: 'Basico', prompt: 'Un archivo .ipynb puede ejecutarse directamente en un interprete Python plano?', options: ['Siempre', 'Nunca, se requiere entorno notebook compatible', 'Solo en Linux', 'Solo despues de convertirlo a CSV'], answer: 1, explanation: 'El formato notebook requiere herramientas compatibles con celdas y metadatos.' },
  { id: 8, topic: TOPICS[1], difficulty: 'Intermedio', prompt: 'Si una libreria no viene instalada en el entorno de notebook, que practica es correcta?', options: ['Importarla igual y esperar carga dinamica', 'Instalarla en el entorno activo con pip', 'Duplicar el kernel', 'Cambiar el archivo a .py y reintentar'], answer: 1, explanation: 'La instalacion en el ambiente correcto garantiza que el kernel pueda resolver las dependencias.' },
  { id: 9, topic: TOPICS[1], difficulty: 'Intermedio', prompt: 'Cual es una via valida para cargar un dataset en Jupyter?', options: ['Solo desde disco local', 'Solo por API privada', 'Local, URL o unidad montada', 'No se pueden cargar datasets externos'], answer: 2, explanation: 'El microtest contempla varias rutas de entrada de datos, no una sola estrategia.' },
  { id: 10, topic: TOPICS[1], difficulty: 'Avanzado', prompt: 'Respecto a la ejecucion de celdas en Jupyter, cual es cierta?', options: ['Solo permite ejecutar todo desde inicio', 'Solo permite ejecutar una celda aislada', 'Permite ejecutar una celda o un tramo del cuaderno', 'No permite ejecucion selectiva'], answer: 2, explanation: 'Se puede ejecutar celda a celda o bloques, dependiendo del flujo de analisis.' },

  { id: 11, topic: TOPICS[2], difficulty: 'Basico', prompt: 'NumPy y SciPy se consideran principalmente librerias de:', options: ['Visualizacion avanzada', 'Calculo cientifico', 'Sistemas expertos', 'Recomendacion hibrida'], answer: 1, explanation: 'Aportan base numerica para operaciones matriciales y metodos cientificos sobre los que se apoyan otros frameworks.' },
  { id: 12, topic: TOPICS[2], difficulty: 'Basico', prompt: 'Keras se usa sobre todo para:', options: ['Gestionar SQL distribuido', 'Construir arquitecturas de redes neuronales', 'Limpiar datos tabulares', 'Implementar DFS y BFS'], answer: 1, explanation: 'Keras abstrae la definicion de capas y modelos neuronales.' },
  { id: 13, topic: TOPICS[2], difficulty: 'Intermedio', prompt: 'Scikit-learn destaca porque:', options: ['Solo permite clustering', 'No trabaja con NumPy', 'Incluye modelos y metricas de evaluacion', 'Sustituye a TensorFlow en CNN'], answer: 2, explanation: 'Su fortaleza es ofrecer algoritmos de ML y evaluacion integrados.' },
  { id: 14, topic: TOPICS[2], difficulty: 'Intermedio', prompt: 'Si quieres entrenar una CNN y evaluar su rendimiento con metricas y graficos, que pila es razonable?', options: ['Keras + TensorFlow + Scikit-learn + libreria grafica', 'Solo Matplotlib', 'Solo Pandas', 'Solo Requests'], answer: 0, explanation: 'La arquitectura neuronal, el backend y la evaluacion son capas distintas del flujo de trabajo.' },
  { id: 15, topic: TOPICS[2], difficulty: 'Avanzado', prompt: 'Kaggle y portales de datos abiertos aportan valor porque:', options: ['Restringen el acceso a expertos certificados', 'Dan datasets y contexto de uso para experimentacion', 'Solo almacenan modelos finales', 'Solo contienen datos sinteticos'], answer: 1, explanation: 'Se usan para practicar modelado sobre datos reales y comparar enfoques.' },

  { id: 16, topic: TOPICS[3], difficulty: 'Basico', prompt: 'El aprendizaje con arboles de decision se caracteriza por:', options: ['Aprendizaje inductivo basado en reglas', 'Solo aprendizaje por refuerzo', 'No generar reglas interpretables', 'Usar unicamente etiquetas textuales'], answer: 0, explanation: 'El arbol crea particiones que pueden leerse como premisas y conclusiones.' },
  { id: 17, topic: TOPICS[3], difficulty: 'Basico', prompt: 'En un arbol de clasificacion, las hojas representan:', options: ['Categorias de salida', 'Operadores logicos', 'Centroides', 'Funciones de activacion'], answer: 0, explanation: 'Las hojas son la decision final para la clase objetivo.' },
  { id: 18, topic: TOPICS[3], difficulty: 'Intermedio', prompt: 'Que ventaja practica tienen los arboles frente a modelos caja negra?', options: ['Mayor requerimiento de memoria', 'Interpretabilidad de reglas', 'Incapacidad de poda', 'No requieren datos'], answer: 1, explanation: 'La lectura de rutas facilita justificar decisiones en contextos de negocio.' },
  { id: 19, topic: TOPICS[3], difficulty: 'Intermedio', prompt: 'Para predecir una categoria entre cinco candidatos de voto, conviene usar:', options: ['Arbol de regresion', 'Arbol de clasificacion', 'K-means puro', 'Modelo no supervisado sin etiquetas'], answer: 1, explanation: 'El objetivo es categorico, por lo que la formulacion correcta es clasificacion.' },
  { id: 20, topic: TOPICS[3], difficulty: 'Avanzado', prompt: 'Random Forest mejora respecto a un arbol unico porque:', options: ['Reemplaza por completo la aleatoriedad', 'Combina multiples arboles y reduce varianza', 'Elimina el sobreajuste en todos los casos', 'No necesita validacion'], answer: 1, explanation: 'El ensamble agrega robustez al promediar decisiones de varios estimadores.' },

  { id: 21, topic: TOPICS[4], difficulty: 'Basico', prompt: 'Apriori se conoce en la materia como un algoritmo de:', options: ['Busqueda adversarial', 'Reglas de asociacion', 'Optimizacion por gradiente', 'Series temporales'], answer: 1, explanation: 'Apriori busca relaciones frecuentes entre items para construir reglas.' },
  { id: 22, topic: TOPICS[4], difficulty: 'Basico', prompt: 'Un item-set en reglas de asociacion es:', options: ['Un conjunto de pares atributo-valor', 'Una red neuronal pequeña', 'Una sola etiqueta de clase', 'Una metrica de error'], answer: 0, explanation: 'Es la unidad base para descubrir coocurrencias y derivar reglas.' },
  { id: 23, topic: TOPICS[4], difficulty: 'Intermedio', prompt: 'Las dos fases tipicas de Apriori son:', options: ['Limpieza y visualizacion', 'Generacion de item-sets y generacion de reglas', 'Entrenamiento y backpropagation', 'Convolucion y pooling'], answer: 1, explanation: 'Primero se encuentran conjuntos frecuentes; luego se crean reglas candidatas.' },
  { id: 24, topic: TOPICS[4], difficulty: 'Intermedio', prompt: 'PRISM se clasifica como algoritmo de:', options: ['Recubrimiento secuencial para reglas de clasificacion', 'Clustering jerarquico', 'Busqueda informada', 'Regresion lineal'], answer: 0, explanation: 'Construye reglas paso a paso hasta cubrir los ejemplos relevantes.' },
  { id: 25, topic: TOPICS[4], difficulty: 'Avanzado', prompt: 'En PRISM, una regla se acepta cuando:', options: ['Todavia cubre negativos', 'No quedan ejemplos negativos cubiertos', 'Minimiza distancia euclidea', 'Solo si tiene soporte 1.0'], answer: 1, explanation: 'El criterio busca pureza de la regla respecto a la clase objetivo.' },

  { id: 26, topic: TOPICS[5], difficulty: 'Basico', prompt: 'En la analogia biologica, la salida de una red neuronal se asemeja a:', options: ['Dendritas', 'Soma', 'Axon', 'Mielina'], answer: 2, explanation: 'El axon transmite la senal de salida hacia otras unidades, igual que la capa de salida.' },
  { id: 27, topic: TOPICS[5], difficulty: 'Basico', prompt: 'Cual es una desventaja comun de las RNA mencionada en repaso?', options: ['No requieren datos', 'Interpretabilidad compleja y riesgo de sobreajuste', 'No permiten clasificacion', 'No necesitan ajuste de pesos'], answer: 1, explanation: 'Las RNA pueden ser muy eficaces, pero su explicabilidad y generalizacion son retos frecuentes.' },
  { id: 28, topic: TOPICS[5], difficulty: 'Intermedio', prompt: 'El perceptron suele considerarse:', options: ['La red neuronal primigenia', 'Una variante de A*', 'Un sistema de reglas difusas', 'Un clusterizador'], answer: 0, explanation: 'Historicamente se toma como base de las arquitecturas neuronales posteriores.' },
  { id: 29, topic: TOPICS[5], difficulty: 'Intermedio', prompt: 'La retropropagacion del error implica:', options: ['Ajustar pesos en capas previas usando el error de salida', 'Congelar pesos tras cada epoca', 'Eliminar la capa oculta', 'Usar solo reglas if-then'], answer: 0, explanation: 'El error se propaga hacia atras para actualizar pesos y reducir la perdida.' },
  { id: 30, topic: TOPICS[5], difficulty: 'Avanzado', prompt: 'Para predecir series temporales de temperatura, una opcion natural es:', options: ['Red neuronal recurrente', 'Arbol de regresion sin ventanas', 'Apriori', 'Filtro colaborativo'], answer: 0, explanation: 'Las RNN capturan dependencia temporal entre observaciones consecutivas.' },

  { id: 31, topic: TOPICS[6], difficulty: 'Basico', prompt: 'Una convolucion en CNN busca principalmente:', options: ['Encontrar patrones locales en la entrada', 'Generar reglas de asociacion', 'Convertir clases en clusters', 'Evitar por completo regularizacion'], answer: 0, explanation: 'Los filtros convolucionales detectan bordes, texturas y rasgos espaciales.' },
  { id: 32, topic: TOPICS[6], difficulty: 'Basico', prompt: 'Que libreria se usa de forma habitual para arquitecturas CNN en la guia?', options: ['TensorFlow', 'Requests', 'BeautifulSoup', 'OpenCV exclusivamente'], answer: 0, explanation: 'TensorFlow/Keras son el stack recurrente para definir y entrenar CNN.' },
  { id: 33, topic: TOPICS[6], difficulty: 'Intermedio', prompt: 'Cual opcion NO es estrategia de regularizacion en redes profundas?', options: ['Dropout', 'Data augmentation', 'Early stopping', 'Memorizar sin validacion'], answer: 3, explanation: 'Memorizar sin control incrementa sobreajuste; no regulariza el modelo.' },
  { id: 34, topic: TOPICS[6], difficulty: 'Intermedio', prompt: 'Un autoencoder se utiliza para:', options: ['Recomendacion colaborativa directa', 'Compresion y reconstruccion de datos', 'Buscar camino minimo en grafos', 'Calcular factor de certeza'], answer: 1, explanation: 'Aprende representaciones latentes utiles para reduccion de dimensionalidad o deteccion de anomalias.' },
  { id: 35, topic: TOPICS[6], difficulty: 'Avanzado', prompt: 'Si una CNN mejora entrenamiento pero cae en validacion, la lectura mas probable es:', options: ['Bajo sesgo y baja varianza', 'Sobreajuste', 'Datos perfectos', 'Submuestreo correcto'], answer: 1, explanation: 'La brecha entrenamiento-validacion suele indicar mala generalizacion.' },

  { id: 36, topic: TOPICS[7], difficulty: 'Basico', prompt: 'El clustering se encuadra tipicamente en:', options: ['Aprendizaje supervisado', 'Aprendizaje no supervisado', 'Busqueda adversarial', 'Razonamiento simbolico puro'], answer: 1, explanation: 'Trabaja sin etiquetas de clase y descubre agrupaciones por similitud.' },
  { id: 37, topic: TOPICS[7], difficulty: 'Basico', prompt: 'La filosofia central del clustering es:', options: ['Separar por fecha de registro', 'Agrupar objetos similares y separar disimiles', 'Forzar etiquetas previas', 'Optimizar una heuristica adversaria'], answer: 1, explanation: 'Busca cohesion interna y separacion entre grupos.' },
  { id: 38, topic: TOPICS[7], difficulty: 'Intermedio', prompt: 'En k-means, el valor K representa:', options: ['Numero de iteraciones maximas', 'Numero de variables objetivo', 'Numero de clusters esperados', 'Numero de reglas generadas'], answer: 2, explanation: 'K fija cuantas particiones se intentara encontrar en los datos.' },
  { id: 39, topic: TOPICS[7], difficulty: 'Intermedio', prompt: 'Una debilidad habitual de k-means es:', options: ['No necesita inicializacion', 'Sus resultados pueden variar por aleatoriedad inicial', 'No permite distancia', 'Es un metodo supervisado'], answer: 1, explanation: 'La seleccion inicial de centroides puede llevar a minimos locales distintos.' },
  { id: 40, topic: TOPICS[7], difficulty: 'Avanzado', prompt: 'Cual escenario NO es el mas natural para clustering puro?', options: ['Segmentar clientes por comportamiento', 'Agrupar documentos similares', 'Detectar patrones sin etiquetas', 'Predecir etiqueta conocida con historial etiquetado'], answer: 3, explanation: 'Cuando ya hay etiquetas objetivo claras, se formula como problema supervisado.' },

  { id: 41, topic: TOPICS[8], difficulty: 'Basico', prompt: 'El filtrado colaborativo recomienda en funcion de:', options: ['Similitud entre usuarios o interacciones', 'Solo contenido textual de items', 'Un arbol de decision fijo', 'Unicamente datos demograficos'], answer: 0, explanation: 'Aprovecha patrones de consumo compartidos entre usuarios e items.' },
  { id: 42, topic: TOPICS[8], difficulty: 'Basico', prompt: 'En recomendacion basada en contenido, la clave tecnica es:', options: ['Eliminar representacion de items', 'Modelar similitud entre caracteristicas de items', 'Usar solo reglas de Bayes', 'Evitar cualquier feature engineering'], answer: 1, explanation: 'Sin una representacion util, no puede calcularse cercania entre items.' },
  { id: 43, topic: TOPICS[8], difficulty: 'Intermedio', prompt: 'Que ventaja general ofrecen los sistemas hibridos?', options: ['Descartan por completo colaborativo', 'Combinan fortalezas y reducen limitaciones', 'Solo sirven para catalogos pequenos', 'No requieren datos historicos'], answer: 1, explanation: 'Integrar paradigmas suele mejorar cobertura, robustez y calidad de recomendacion.' },
  { id: 44, topic: TOPICS[8], difficulty: 'Intermedio', prompt: 'En un hibrido mixto, lo habitual es:', options: ['Promediar una sola recomendacion final', 'Mostrar recomendaciones de varios sistemas al mismo tiempo', 'Usar solo filtros por popularidad', 'Ignorar el orden de serializacion en cascada'], answer: 1, explanation: 'El enfoque mixto expone varias listas/fuentes de recomendacion en paralelo.' },
  { id: 45, topic: TOPICS[8], difficulty: 'Avanzado', prompt: 'Cual afirmacion sobre hibridos en cascada es correcta?', options: ['El orden no afecta nunca', 'El orden de modelos puede cambiar el resultado final', 'Solo acepta dos modelos', 'No permite personalizacion'], answer: 1, explanation: 'En cascada, cada etapa refina a la siguiente; por eso el orden importa.' },

  { id: 46, topic: TOPICS[9], difficulty: 'Basico', prompt: 'Una estructura minima de problema de busqueda incluye:', options: ['Estado inicial, estado meta y operadores', 'Solo funcion de activacion', 'Clusters y centroides', 'Reglas lexicas exclusivamente'], answer: 0, explanation: 'Sin esos elementos no se puede recorrer formalmente el espacio de estados.' },
  { id: 47, topic: TOPICS[9], difficulty: 'Basico', prompt: 'La busqueda en profundidad (DFS) se clasifica como:', options: ['Busqueda informada', 'Busqueda no informada', 'Busqueda probabilistica bayesiana', 'Filtrado colaborativo'], answer: 1, explanation: 'No utiliza heuristica explicita para guiar la expansion de nodos.' },
  { id: 48, topic: TOPICS[9], difficulty: 'Intermedio', prompt: 'El algoritmo A* pertenece a:', options: ['Busqueda no informada', 'Busqueda entre adversarios', 'Busqueda informada con heuristica', 'Sistemas expertos difusos'], answer: 2, explanation: 'A* combina coste acumulado y estimacion heuristica para priorizar nodos.' },
  { id: 49, topic: TOPICS[9], difficulty: 'Intermedio', prompt: 'En razonamiento bajo incertidumbre, la suma de probabilidades de evidencias disjuntas que cubren todos los casos debe ser:', options: ['0', '0.5', '1', 'Depende del numero de reglas'], answer: 2, explanation: 'La normalizacion probabilistica exige que la masa total sea igual a 1.' },
  { id: 50, topic: TOPICS[9], difficulty: 'Avanzado', prompt: 'Naive Bayes surge en el curso como:', options: ['Extension exacta del teorema de Turing', 'Simplificacion practica del razonamiento bayesiano', 'Metodo de clustering jerarquico', 'Regla difusa de MYCIN'], answer: 1, explanation: 'Asume independencia condicional para hacer viable la clasificacion probabilistica.' },
];

const initialState = {
  screen: 'home',
  sessions: [],
  exam: null,
  lastResult: null,
};

function gradeFromScore(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestionSet(settings) {
  const selectedTopics = TOPICS.filter((topic) => settings.topics[topic]);
  const byTopic = QUESTION_BANK.filter((q) => selectedTopics.includes(q.topic));
  const byDifficulty =
    settings.difficulty === 'Mixto'
      ? byTopic
      : byTopic.filter((q) => q.difficulty === settings.difficulty);

  const basePool = byDifficulty.length >= settings.count ? byDifficulty : byTopic;
  return shuffle(basePool).slice(0, settings.count);
}

function summarizeResult(exam) {
  const total = exam.questions.length;
  const correct = exam.answers.filter((a) => a.correct).length;
  const score = Math.round((correct / total) * 100);

  const topicStats = TOPICS.map((topic) => {
    const related = exam.questions.filter((q) => q.topic === topic);
    if (!related.length) {
      return { topic, total: 0, correct: 0, score: 0 };
    }
    const relAnswers = exam.answers.filter((a) => a.topic === topic);
    const ok = relAnswers.filter((a) => a.correct).length;
    return {
      topic,
      total: related.length,
      correct: ok,
      score: Math.round((ok / related.length) * 100),
    };
  }).filter((s) => s.total > 0);

  return {
    timestamp: Date.now(),
    date: new Date().toLocaleString('es-MX'),
    score,
    grade: gradeFromScore(score),
    total,
    correct,
    topicStats,
    strengths: topicStats.filter((t) => t.score >= 70).map((t) => t.topic),
    opportunities: topicStats.filter((t) => t.score <= 60).map((t) => t.topic),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'START_EXAM':
      return {
        ...state,
        screen: 'exam',
        exam: {
          settings: action.payload.settings,
          questions: action.payload.questions,
          current: 0,
          selected: null,
          answers: [],
          submitted: false,
          seconds: 0,
          timerEnabled: action.payload.settings.timerEnabled,
        },
        lastResult: null,
      };
    case 'TICK':
      if (!state.exam || !state.exam.timerEnabled) return state;
      return { ...state, exam: { ...state.exam, seconds: state.exam.seconds + 1 } };
    case 'SELECT':
      if (!state.exam || state.exam.submitted) return state;
      return { ...state, exam: { ...state.exam, selected: action.payload } };
    case 'SUBMIT': {
      if (!state.exam || state.exam.submitted || state.exam.selected === null) return state;
      const q = state.exam.questions[state.exam.current];
      const answer = {
        id: q.id,
        topic: q.topic,
        selected: state.exam.selected,
        correct: state.exam.selected === q.answer,
      };
      return {
        ...state,
        exam: { ...state.exam, submitted: true, answers: [...state.exam.answers, answer] },
      };
    }
    case 'NEXT': {
      if (!state.exam || !state.exam.submitted) return state;
      const next = state.exam.current + 1;
      if (next >= state.exam.questions.length) {
        const result = summarizeResult(state.exam);
        return { ...state, screen: 'results', lastResult: { ...result, settings: state.exam.settings, seconds: state.exam.seconds } };
      }
      return {
        ...state,
        exam: {
          ...state.exam,
          current: next,
          submitted: false,
          selected: null,
        },
      };
    }
    case 'SAVE_SESSION':
      if (!state.lastResult) return state;
      return {
        ...state,
        sessions: [...state.sessions, { ...state.lastResult }],
      };
    case 'GO_HOME':
      return { ...state, screen: 'home', exam: null };
    default:
      return state;
  }
}

function formatTime(seconds) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [difficulty, setDifficulty] = useState('Mixto');
  const [count, setCount] = useState(10);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [topics, setTopics] = useState(() =>
    TOPICS.reduce((acc, topic) => ({ ...acc, [topic]: true }), {})
  );
  const [savedResult, setSavedResult] = useState(false);

  useEffect(() => {
    if (state.screen !== 'exam') return undefined;
    const id = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(id);
  }, [state.screen]);

  useEffect(() => {
    setSavedResult(false);
  }, [state.lastResult?.timestamp]);

  const selectedTopicCount = useMemo(
    () => Object.values(topics).filter(Boolean).length,
    [topics]
  );

  const historyLineData = useMemo(
    () => state.sessions.map((s, idx) => ({ intento: idx + 1, score: s.score })),
    [state.sessions]
  );

  const startExam = () => {
    const settings = { difficulty, count, topics, timerEnabled };
    const questions = buildQuestionSet(settings);
    dispatch({ type: 'START_EXAM', payload: { settings, questions } });
  };

  const retake = (reuse) => {
    const base = reuse && state.lastResult ? state.lastResult.settings : { difficulty, count, topics, timerEnabled };
    const questions = buildQuestionSet(base);
    dispatch({ type: 'START_EXAM', payload: { settings: base, questions } });
  };

  if (state.screen === 'exam' && state.exam) {
    const q = state.exam.questions[state.exam.current];
    const progress = Math.round(((state.exam.current + 1) / state.exam.questions.length) * 100);

    return (
      <main className="mx-auto max-w-5xl px-4 py-6 md:py-10">
        <section className="rounded-3xl border border-slate-200/70 bg-white/80 p-5 shadow-xl backdrop-blur md:p-8 fade-in">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="title-font text-2xl font-bold text-slate-800 md:text-3xl">Simulador TIA - Examen</h1>
            {state.exam.timerEnabled ? (
              <div className="rounded-full bg-slate-900 px-4 py-1 text-sm font-semibold text-white">Tiempo {formatTime(state.exam.seconds)}</div>
            ) : null}
          </div>

          <div className="mb-6">
            <div className="mb-2 flex justify-between text-sm font-medium text-slate-600">
              <span>Pregunta {state.exam.current + 1} de {state.exam.questions.length}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200">
              <div className="h-2 rounded-full bg-teal-600 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <article key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm fade-in">
            <p className="mb-2 text-sm font-semibold text-teal-700">{q.topic} · {q.difficulty}</p>
            <h2 className="mb-5 text-lg font-semibold text-slate-900 md:text-xl">{q.prompt}</h2>

            <div className="space-y-3">
              {q.options.map((opt, idx) => {
                const isSelected = state.exam.selected === idx;
                const show = state.exam.submitted;
                const isCorrect = idx === q.answer;
                const isWrongSelection = show && isSelected && !isCorrect;
                const bg = show
                  ? isCorrect
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                    : isWrongSelection
                    ? 'bg-red-100 border-red-500 text-red-900'
                    : 'bg-white border-slate-300 text-slate-700'
                  : isSelected
                  ? 'bg-sky-100 border-sky-500 text-sky-900'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50';

                return (
                  <button
                    type="button"
                    key={`${q.id}-${idx}`}
                    className={`w-full rounded-xl border p-3 text-left transition ${bg}`}
                    onClick={() => dispatch({ type: 'SELECT', payload: idx })}
                  >
                    <span className="mr-2 font-semibold">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {state.exam.submitted ? (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <p className="mb-1 font-semibold text-slate-900">Explicacion breve</p>
                <p>{q.explanation}</p>
              </div>
            ) : null}
          </article>

          <div className="mt-6 flex gap-3">
            {!state.exam.submitted ? (
              <button
                type="button"
                className="rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white shadow hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={state.exam.selected === null}
                onClick={() => dispatch({ type: 'SUBMIT' })}
              >
                Enviar respuesta
              </button>
            ) : (
              <button
                type="button"
                className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white shadow hover:bg-slate-700"
                onClick={() => dispatch({ type: 'NEXT' })}
              >
                Siguiente pregunta
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  if (state.screen === 'results' && state.lastResult) {
    const r = state.lastResult;
    const radarData = r.topicStats.map((t) => ({ tema: t.topic.slice(0, 16), score: t.score }));
    const repasoItems = r.opportunities.length
      ? r.opportunities
      : r.topicStats.filter((t) => t.score < 70).map((t) => t.topic);

    return (
      <main className="mx-auto max-w-6xl px-4 py-6 md:py-10 fade-in">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl md:col-span-1">
            <h1 className="title-font text-3xl font-bold text-slate-900">Resultados</h1>
            <p className="mt-2 text-slate-600">Intento finalizado el {r.date}</p>
            <p className="mt-6 text-5xl font-bold text-teal-700">{r.score}%</p>
            <p className="mt-1 text-lg font-semibold text-slate-800">Calificacion {r.grade}</p>
            <p className="mt-2 text-sm text-slate-600">Aciertos {r.correct} de {r.total} · Tiempo {formatTime(r.seconds)}</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl md:col-span-2">
            <h2 className="mb-3 text-xl font-semibold text-slate-900">Desglose por tema</h2>
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={r.topicStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="topic" hide />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="score" name="Score %" fill="#0f766e" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl">
            <h3 className="mb-3 text-lg font-semibold text-emerald-700">Fortalezas detectadas</h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {(r.strengths.length ? r.strengths : ['Aun no hay temas por encima de 70%']).map((topic) => (
                <li key={topic} className="rounded-lg bg-emerald-50 px-3 py-2">{topic}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl">
            <h3 className="mb-3 text-lg font-semibold text-amber-700">Areas de oportunidad</h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {(r.opportunities.length ? r.opportunities : ['Buen dominio general, mantén repaso espaciado.']).map((topic) => (
                <li key={topic} className="rounded-lg bg-amber-50 px-3 py-2">{topic}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl">
            <h3 className="mb-3 text-lg font-semibold text-slate-900">Radar de dominio</h3>
            <div className="h-72">
              <ResponsiveContainer>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="tema" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar dataKey="score" stroke="#0f5d64" fill="#0f5d64" fillOpacity={0.35} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl">
            <h3 className="mb-3 text-lg font-semibold text-slate-900">Repaso personalizado</h3>
            <div className="space-y-3 text-sm text-slate-700">
              {repasoItems.map((topic) => (
                <article key={topic} className="rounded-xl bg-slate-50 p-3">
                  <p className="font-semibold text-slate-900">{topic}</p>
                  <p>{CONCEPT_REVIEW[topic]}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700" onClick={() => retake(true)}>
            Volver a tomar examen (mismo temario)
          </button>
          <button type="button" className="rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800" onClick={() => retake(false)}>
            Nuevo examen
          </button>
          <button
            type="button"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50"
            onClick={() => {
              dispatch({ type: 'SAVE_SESSION' });
              setSavedResult(true);
            }}
          >
            Guardar sesion
          </button>
          <button type="button" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50" onClick={() => dispatch({ type: 'GO_HOME' })}>
            Ir a inicio
          </button>
        </section>

        {savedResult ? <p className="mt-3 text-sm font-semibold text-emerald-700">Sesion guardada en el historial.</p> : null}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 md:py-10 fade-in">
      <section className="grid gap-4 md:grid-cols-5">
        <div className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl md:col-span-3">
          <h1 className="title-font text-4xl font-bold text-slate-900">Preparador de Examen - Tecnicas de IA</h1>
          <p className="mt-2 text-slate-600">SPA basada en ideas clave y estilo real de microtests del semestre.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium">
              Dificultad
              <select className="mt-2 w-full rounded-lg border border-slate-300 p-2" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                {['Basico', 'Intermedio', 'Avanzado', 'Mixto'].map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium">
              Numero de preguntas
              <select className="mt-2 w-full rounded-lg border border-slate-300 p-2" value={count} onChange={(e) => setCount(Number(e.target.value))}>
                {[5, 10, 15, 20, 30].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2 text-sm font-semibold text-slate-800">Selector de temas ({selectedTopicCount})</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {TOPICS.map((topic) => (
                <label key={topic} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={topics[topic]}
                    onChange={() => setTopics((prev) => ({ ...prev, [topic]: !prev[topic] }))}
                  />
                  <span>{topic}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-800">
            <input type="checkbox" checked={timerEnabled} onChange={(e) => setTimerEnabled(e.target.checked)} />
            Timer visible durante examen
          </label>

          <div className="mt-6">
            <button
              type="button"
              className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white shadow hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!selectedTopicCount}
              onClick={startExam}
            >
              Comenzar examen
            </button>
          </div>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl md:col-span-2">
          <h2 className="text-xl font-semibold text-slate-900">Historial y progreso</h2>
          {state.sessions.length ? (
            <>
              <div className="mt-3 h-44">
                <ResponsiveContainer>
                  <LineChart data={historyLineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="intento" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="score" name="Score %" stroke="#0f5d64" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 max-h-64 overflow-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs md:text-sm">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="px-2 py-2">Fecha</th>
                      <th className="px-2 py-2">#</th>
                      <th className="px-2 py-2">Score</th>
                      <th className="px-2 py-2">Tendencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.sessions.map((s, idx) => {
                      const prev = idx > 0 ? state.sessions[idx - 1].score : null;
                      const trend = prev === null ? '-' : s.score > prev ? 'Mejora' : s.score < prev ? 'Baja' : 'Igual';
                      return (
                        <tr key={s.timestamp} className="border-t border-slate-200">
                          <td className="px-2 py-2">{s.date}</td>
                          <td className="px-2 py-2">{s.total}</td>
                          <td className="px-2 py-2 font-semibold">{s.score}%</td>
                          <td className="px-2 py-2">{trend}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-600">Aun no hay sesiones guardadas. Tras finalizar un examen, usa "Guardar sesion" para registrar tu avance.</p>
          )}
        </aside>
      </section>
    </main>
  );
}
