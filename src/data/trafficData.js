
var API_KEY = '77f9b1d7-b76c-4a21-abd3-2ade0ec037ec';

var BASE_URL = 'https://api-maps.yandex.ru/2.1/?apikey=77f9b1d7-b76c-4a21-abd3-2ade0ec037ec&lang=ru_RU';

// Координаты Москвы (ключевые точки)
var MOSCOW_POINTS = [
  { id: 1, lat: 55.7558, lon: 37.6173, title: "Красная площадь" },
  { id: 2, lat: 55.7602, lon: 37.6188, title: "Театральная площадь" },
  { id: 3, lat: 55.7512, lon: 37.6184, title: "Тверская улица" },
  { id: 4, lat: 55.7887, lon: 37.5370, title: "Парк Победы" }
];

export async function fetchTrafficData() {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY') {
    console.warn('API ключ не вставлен. Используются тестовые данные.');
    return getMockData();
  }
}
  var results = [];


  for (var i = 0; i < MOSCOW_POINTS.length; i++) {
    var point = MOSCOW_POINTS[i];
    try {
      var url = `${BASE_URL}?key=${API_KEY}&point=${point.lat},${point.lon}`;
      var response = await fetch(url);
      var data = await response.json();

      if (data && data.flowSegmentData) {
        var speed = data.flowSegmentData.currentSpeed;
        var freeFlow = data.flowSegmentData.freeFlowSpeed;
        var ratio = speed / freeFlow;
        
        var level = 'medium';
        if (ratio > 0.8) level = 'free';
        else if (ratio < 0.5) level = 'heavy';

        results.push({
          id: point.id,
          coordinate: { latitude: point.lat, longitude: point.lon },
          title: point.title,
          description: getTrafficDescription(level),
          level: level,
          speed: speed,
          freeFlowSpeed: freeFlow
        });
      }
    } catch (error) {
      console.log(`Ошибка загрузки для ${point.title}:`, error.message);
    }
  }


  return results.length > 0 ? results : getMockData();
}

function getTrafficDescription(level) {
  if (level === 'free') return 'Свободно';
  if (level === 'medium') return 'Средняя загрузка';
  return 'Пробка!';
}

function getMockData() {
  return [
    { id: 1, coordinate: { latitude: 55.7558, longitude: 37.6173 }, title: "Красная площадь", description: "Свободно", level: "free", speed: 50 },
    { id: 2, coordinate: { latitude: 55.7602, longitude: 37.6188 }, title: "Театральная", description: "Средняя", level: "medium", speed: 25 },
    { id: 3, coordinate: { latitude: 55.7512, longitude: 37.6184 }, title: "Тверская", description: "Пробка", level: "heavy", speed: 8 }
  ];
}

export function getMarkerColor(level) {
  if (level === 'free') return 'green';
  if (level === 'medium') return 'orange';
  return 'red';
}