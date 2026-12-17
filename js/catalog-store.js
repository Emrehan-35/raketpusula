/* ==========================================================================
   RaketPusula — Birleşik Ekipman Deposu (Küratörlü Modeller + Çoklu Mağaza Teklifleri)
   Her ürün için yalnızca gerçekten listelendiği mağazaların doğrudan ürün linki tutulur.
   Türkçe karakter uyumlu eşleştirme, doğru katman/karbon sınıflandırması ve
   üreticiye özel gerçek sünger kalınlıkları içerir.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.CatalogStore = (function () {
  var _cachedBlades = null;
  var _cachedRubbers = null;

  var BRAND_NORMALIZE = {
    'andro': 'Andro',
    'arbalest': 'Arbalest',
    'avalox': 'Avalox',
    'butterfly': 'Butterfly',
    'dhs': 'DHS',
    'donic': 'Donic',
    'dr. neubauer': 'Dr. Neubauer',
    'dr neubauer': 'Dr. Neubauer',
    'dr.neubauer': 'Dr. Neubauer',
    'friendship': 'Friendship',
    'friendship / lkt': 'Friendship',
    'lkt': 'Friendship',
    'giant dragon': 'Giant Dragon',
    'gewo': 'Gewo',
    'joola': 'Joola',
    'kbs': 'KBS',
    'nittaku': 'Nittaku',
    'palio': 'Palio',
    'sanwei': 'Sanwei',
    'sauer & troger': 'Sauer & Troger',
    'sauer&troger': 'Sauer & Troger',
    'spinlord': 'Spinlord',
    'stiga': 'Stiga',
    'tibhar': 'Tibhar',
    'tsp': 'Victas',
    'tsp / victas': 'Victas',
    'victas': 'Victas',
    'werk': 'Werk',
    'xiom': 'Xiom',
    'yasaka': 'Yasaka',
    'yinhe': 'Yinhe'
  };

  function toAsciiLower(str) {
    return String(str || '')
      .replace(/İ/g, 'i')
      .replace(/I/g, 'i')
      .replace(/ı/g, 'i')
      .replace(/[Şş]/g, 's')
      .replace(/[Ğğ]/g, 'g')
      .replace(/[Üü]/g, 'u')
      .replace(/[Öö]/g, 'o')
      .replace(/[Çç]/g, 'c')
      .toLowerCase()
      .replace(/\u0307/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanBrand(brand) {
    var k = toAsciiLower(brand);
    if (!k) return 'Diğer';
    if (BRAND_NORMALIZE[k]) return BRAND_NORMALIZE[k];
    var compact = k.replace(/\s+/g, '');
    if (BRAND_NORMALIZE[compact]) return BRAND_NORMALIZE[compact];
    return String(brand || '').trim() || 'Diğer';
  }

  function normalizeKey(brand, name) {
    var bClean = toAsciiLower(brand).replace(/[^a-z0-9]/g, '');
    var nRaw = toAsciiLower(name)
      .replace(/\borijinal\b/g, 'original')
      .replace(/\bsuper\b/g, 'super')
      .replace(/\binnerforce\s+layer\b/g, 'innerforce')
      .replace(/\bbalsa\s+carbon\s+x5\b/g, 'balsa carbo x5')
      .replace(/\bzoran\s+primorac(\s+off-?)?\b/g, 'primorac')
      .replace(/\bprimorac\s+off-?$/g, 'primorac')
      .replace(/\bsamsonov\s+stratus\s+power\s+wood\b/g, 'stratus power wood')
      .replace(/\bhugo\s+calderano\s+hal\b/g, 'hugo hal')
      .replace(/\bma\s+lin\s+extra\s+off\b(?!ensive)/g, 'ma lin extra offensive')
      .replace(/\b(masa\s*tenisi|tahtasi|tahta|lastigi|lastik|raket|raketi|blade|rubber|duz|tirtik|tirtil|putur|puturlu|dolu\s*sap|yeni)\b/g, ' ')
      .replace(/[^a-z0-9]/g, '');
    if (bClean && nRaw.indexOf(bClean) === 0) return nRaw;
    return bClean + nRaw;
  }

  function inferTier(price) {
    if (!price || price < 1800) return 'budget';
    if (price < 3500) return 'mid';
    if (price < 6000) return 'upper';
    return 'pro';
  }

  function inferBladeProfile(name) {
    var n = toAsciiLower(name);
    var isDef = /\bdef\b|defen[cs]e|defance|defan[cs]e|matsushita|chop|guardian|barricade|innershield|diode|defplay|aigis|dominate|joo\s*see\s*hyuk|hadrawsield|world\s*champion/.test(n);
    var isAllPlus = /\ball\+|allplay|allround\s*extra|sweden\s*extra|balsa\s*allround|\bar\+|\ball\/s\b|allround\s*evolution/.test(n);
    var isAll = !isAllPlus && !isDef && (/\ball\b|allround|classic(?!.*carbon)|evolu|grubb|dotec\s*all|\bpower\s*ar\b|blue\s*feeling/.test(n));
    var isOffPlus = /off\+|super\s*alc|super\s*zlc|hyper\s*carbon|garaydia|sardius|primorac\s*carbon|schlager|triple\s*carbon|carbospeed|t\s*10\s*s|t\s*11\s*s|mazunov/.test(n);
    var isOffMinus = /off-|soft\s*carbon|emotion|primorac(?!\s*carbon)/.test(n);

    var isAllWoodException = /falcima|falck\s*w7|drinkhall\s*(allround|offensive)|classic\s*allround|clipper\s*cybershape/.test(n);

    var isOnePly = /h\s*-\s*1\s*-\s*9|cypress(?!.*carbon)|1\s*ply|senkoh\s*1/.test(n);
    var isThreePly = /h\s*-\s*3\s*-\s*9|co-s\s*3|3\s*ply/.test(n);
    var isThreePlusTwoCarbon = /primorac\s*carbon|sardius|schlager|garaydia|balsa.*carbo|balsa.*fib|carbo\s*speed|carbospeed|black\s*devil|kanter|timo\s*boll\s*caf|sk\s*carbon|ignito|strato(?!s)|axelo|\bt\s*10\s*s\b|\bt\s*11\s*s\b|high\s*tech\s*cypress\s*carbon/.test(n);
    var isInnerCarbon = /inner|innerforce|innershield|\bci\b|\bfi\b|alxi|zlxi|tmxi|xaxi|\bb2x\b|fang\s*bo\s*carbon|long\s*5|\b301\b|cybershape\s*carbon|ovtcharov\s*no\.?\s*1|waldner\s*senso\s*carbon|ma\s*lin\s*soft\s*carbon|soft\s*carbon|whiper\s*inner|acoustic\s*carbon\s*inner|shang\s*kun|zx-gear\s*in|rosskopf\s*emotion|harimoto\s*(innerforce|alc|zlc)|franziska|apolonia/.test(n);
    var isSevenPlusCarbon = /clipper\s*cc/.test(n);
    var isOuterCarbon = !isAllWoodException && (
      /\b(carbon|karbon|carbo|alc|zlc|szlc|zlf|t5000|tamca|ulc|cnf|caf|hal|alx|zlx|tmx|arx|axl|zxl|klc|pbo|cc|7c|jc|co|fo)\b/.test(n) ||
      /viscaria|jun\s*mizutani|freitas|zhang\s*jike|fan\s*zhendong|lin\s*gaoyuan|lin\s*yun|stradivarius|hayabusa\s*(arx|hx|zl|zlx)|baum\s*esp|waldner\s*diablo|waldner\s*legend|waldner\s*ultra\s*senso|carbonado|dynasty\s*carbon|intensity\s*carbon|krypto\s*carbon|triple\s*carbon|black\s*carbon|mk\s*carbon|carbon\s*shot|balat\s*cc|balat\s*pro|hitit\s*7c|texa|kevlar|arylate|aramid|fiber|fibre|sirocco\s*sr-a|cw-c|dipper\s*s80|alnade|falck\s*carbon|max\s*carbon|sweden\s*ek\s*carbon|revoldia/.test(n)
    );
    var isNinePly = /avalox\s*p900|hybrid\s*wood|\bpg9\b|9\s*ply/.test(n);
    var isSevenPly = /\b7\b|seven|clipper|fextra|\bpg7\b|\bsk7\b|\bp700\b|force\s*pro|matador|hadraw\s*(sk|sr)|gauzy\s*(bl7|sl)|extreme\s*s|xiom\s*solo|persson\s*powerplay|dynamic\s*j7|alexis\s*lebrun\s*off$|ma\s*lin\s*extra\s*special|max\s*wood|falck\s*w7|ebenholz.*vii|rosewood.*vii|pd\s*437|pd\s*537|\bu2\b|mazunov/.test(n);
    var isKnownOffWood = /korbel|clipper|ebenholz|rosewood|eternity|celero|nostalgic|azalea|legnos|cybershape\s*wood|pg7|pg9|avalox\s*p[579]00|force\s*pro|matador|original\s*senso\s*v\s*1|waldner\s*senso\s*v\s*1|ovtcharov\s*senso\s*v\s*1|ma\s*lin\s*extra/.test(n);

    var composition = '5_wood';
    var compositionLabel = '5 Katman Doğal Ağaç';
    var plies = 5;

    if (isOnePly) {
      composition = '1_wood';
      compositionLabel = '1 Katman Tek Parça Hinoki';
      plies = 1;
    } else if (isThreePly) {
      composition = '3_wood';
      compositionLabel = '3 Katman Doğal Ağaç';
      plies = 3;
    } else if (isThreePlusTwoCarbon) {
      composition = 'outer_carbon';
      compositionLabel = '3 Ağaç + 2 Karbon/Fiber (5 Katman)';
      plies = 5;
    } else if (isInnerCarbon) {
      composition = 'inner_carbon';
      plies = 7;
      if (/alxi|\balc\b|long\s*5|\b301\b|\bb2x\b|fang\s*bo|harimoto|ovtcharov\s*no/.test(n)) compositionLabel = '5 Ağaç + 2 İç ALC Karbon';
      else if (/zlxi|\bzlc\b|franziska|apolonia/.test(n)) compositionLabel = '5 Ağaç + 2 İç ZLC Karbon';
      else if (/zlf|innershield/.test(n)) compositionLabel = '5 Ağaç + 2 İç ZL-Fiber';
      else if (/t5000|tamca/.test(n)) compositionLabel = '5 Ağaç + 2 İç Tamca Karbon';
      else if (/tmxi/.test(n)) compositionLabel = '5 Ağaç + 2 İç TMX Karbon';
      else if (/\bci\b|kvl/.test(n)) compositionLabel = '5 Ağaç + 2 İç KVL Karbon';
      else compositionLabel = '5 Ağaç + 2 İç Karbon/Fiber';
    } else if (isSevenPlusCarbon) {
      composition = 'outer_carbon';
      compositionLabel = '7 Katman Ağaç + Karbon Kristal';
      plies = 7;
    } else if (isOuterCarbon) {
      composition = 'outer_carbon';
      plies = 7;
      if (/super\s*alc/.test(n)) compositionLabel = '5 Ağaç + 2 Dış Super ALC';
      else if (/super\s*zlc/.test(n)) compositionLabel = '5 Ağaç + 2 Dış Super ZLC';
      else if (/\balc\b|viscaria|zhang\s*jike|fan\s*zhendong|lin\s*gaoyuan|freitas|timo\s*boll\s*alc|klc/.test(n)) compositionLabel = '5 Ağaç + 2 Dış ALC Karbon';
      else if (/\bzlc\b|jun\s*mizutani|lin\s*yun/.test(n)) compositionLabel = '5 Ağaç + 2 Dış ZLC Karbon';
      else if (/\bcnf\b|revoldia/.test(n)) compositionLabel = '5 Ağaç + 2 Dış CNF Fiber';
      else if (/t5000|tamca/.test(n)) compositionLabel = '5 Ağaç + 2 Dış Tamca Karbon';
      else if (/\bhal\b/.test(n)) compositionLabel = '5 Ağaç + 2 Dış Hyper Axylium Fiber';
      else if (/aramid|kevlar|stradivarius|baum\s*esp|true\s*carbon/.test(n)) compositionLabel = '5 Ağaç + 2 Dış Aramid-Karbon';
      else if (/alx|zlx|tmx|arx|axl|zxl/.test(n)) compositionLabel = '5 Ağaç + 2 Dış Hibrit Fiber-Karbon';
      else compositionLabel = '5 Ağaç + 2 Dış Karbon/Fiber';
    } else if (isNinePly) {
      composition = '9_wood';
      compositionLabel = '9 Katman Doğal Ağaç';
      plies = 9;
    } else if (isSevenPly) {
      composition = '7_wood';
      compositionLabel = '7 Katman Doğal Ağaç';
      plies = 7;
    }

    var isAnyCarbon = composition === 'inner_carbon' || composition === 'outer_carbon';
    var speedClass = 'OFF';
    if (isDef) speedClass = 'DEF';
    else if (isAllPlus) speedClass = 'ALL+';
    else if (isAll) speedClass = 'ALL';
    else if (isOffPlus) speedClass = 'OFF+';
    else if (isOffMinus) speedClass = 'OFF-';
    else if (!isAnyCarbon && !isSevenPly && !isNinePly && !isKnownOffWood && !/\boff\b/.test(n)) speedClass = 'ALL+';

    var speed = 76, control = 82, feel = 83;
    var level = ['developing', 'intermediate'];
    var styles = ['allround', 'off_spin'];

    if (speedClass === 'DEF') {
      speed = isAnyCarbon ? 56 : 48; control = 93; feel = 90;
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['defensive', 'control_block'];
    } else if (speedClass === 'ALL') {
      speed = 61; control = 92; feel = 90;
      level = ['beginner', 'developing'];
      styles = ['allround', 'control_block'];
    } else if (speedClass === 'ALL+') {
      speed = 68; control = 88; feel = 87;
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['allround', 'off_spin'];
    } else if (speedClass === 'OFF-') {
      speed = isAnyCarbon ? 81 : 78; control = 85; feel = 87;
      level = ['developing', 'intermediate'];
      styles = ['off_spin', 'allround'];
    } else if (speedClass === 'OFF+') {
      speed = 94; control = 70; feel = 77;
      level = ['advanced'];
      styles = ['off_speed', 'off_spin'];
    } else {
      speed = isAnyCarbon ? (isInnerCarbon ? 88 : 91) : (isSevenPly ? 85 : 83);
      control = isAnyCarbon ? (isInnerCarbon ? 81 : 76) : 81;
      feel = isInnerCarbon ? 86 : (isAnyCarbon ? 79 : 85);
      level = isAnyCarbon ? ['intermediate', 'advanced'] : ['developing', 'intermediate', 'advanced'];
      styles = ['off_spin', 'off_speed'];
    }

    var isPen = /penhold|ch\.?\s*pen|\bcp\b/.test(n);

    return {
      speedClass: speedClass,
      composition: composition,
      compositionLabel: compositionLabel,
      plies: plies,
      hardness: isAnyCarbon && !isInnerCarbon ? 'Sert' : (speedClass === 'DEF' || speedClass === 'ALL' ? 'Yumuşak' : 'Orta'),
      speed: speed,
      control: control,
      feel: feel,
      level: level,
      styles: styles,
      handles: isPen ? ['PEN'] : ['FL', 'ST']
    };
  }

  function inferRubberProfile(name, category) {
    var n = toAsciiLower(name);
    var rType = category === 'short_pips' ? 'short_pips'
      : category === 'long_pips' ? 'long_pips'
      : category === 'anti' ? 'anti' : 'esn';

    if (rType === 'esn') {
      if (/feint\s*long|curl\s*p|grass\s*d\.?tecs|\b837\b|\b388d\b|\b755\b|neptune|cloud.*fog|hellfire|dornenglanz|kamikaze|octopus|vega\s*lpo|piranj?a|piranha|vertical\s*55|uzun\s*putur|uzun\s*tirtil/.test(n)) {
        rType = 'long_pips';
      } else if (/flarestorm|challenger\s*attack|raystorm|speedy\s*soft|\bkiller\b|aggressor|\b802\b|\b563\b|spectol|impartial|waran|rakza\s*po|blowfish|hexer\s*pips|degu|keiler|gipfelsturm|moristo\s*sp|spinpips|kisa\s*putur|kisa\s*tirtil/.test(n)) {
        rType = 'short_pips';
      } else if (/super\s*anti|\banti\b|gorilla|scandal|transformer|reflection|vortex|\babs\s*[23]\b/.test(n)) {
        rType = 'anti';
      } else if (/hurricane|skyline|battle|729|mercury|pf4|tacky|sticky|09c|hybrid|k3|\bmk\b|bluegrip|rakza\s*z|big\s*dipper|jupiter/.test(n)) {
        rType = /09c|k3|\bmk\b|bluegrip|rakza\s*z|dipper|jupiter|sticky|hybrid/.test(n) ? 'hybrid' : 'chinese_tacky';
      } else if (/sriver|mark\s*v|rapid|classic|vari\s*spin|super\s*soft|cj8000|flextra/.test(n)) {
        rType = 'classic';
      }
    }

    var typeLabel = rType === 'short_pips' ? 'Kısa Tırtıl'
      : rType === 'long_pips' ? 'Uzun Tırtıl'
      : rType === 'anti' ? 'Anti-Spin'
      : rType === 'hybrid' ? 'Hibrit (Hafif Yapışkan)'
      : rType === 'chinese_tacky' ? 'Çin Yapışkan'
      : rType === 'classic' ? 'Klasik Kontrol' : 'Modern ESN / Tensiyonlu';

    var isSoft = /soft|\bfx\b|euro|europe|sound|light|s3|z3|r42|c42|35|37|40|42|intro/.test(n);
    var isHard = /hard|pro|\bmax\b|asia|50|52|53|55|c53|r50|r53|z1|\bh\b|tenergy\s*05(?!\s*fx)|dignics/.test(n);

    var speed = 84, spin = 87, control = 82, hardnessDeg = 45, hardnessLabel = 'Orta';
    var level = ['developing', 'intermediate'];
    var styles = ['off_spin', 'allround'];

    if (rType === 'long_pips') {
      speed = 38; spin = 47; control = 87; hardnessDeg = null; hardnessLabel = 'Yumuşak';
      level = ['developing', 'intermediate', 'advanced'];
      styles = ['defensive', 'control_block'];
    } else if (rType === 'anti') {
      speed = 36; spin = 24; control = 89; hardnessDeg = null; hardnessLabel = 'Yumuşak';
      level = ['developing', 'intermediate', 'advanced'];
      styles = ['defensive', 'control_block'];
    } else if (rType === 'short_pips') {
      speed = 87; spin = 58; control = 84; hardnessDeg = 40; hardnessLabel = 'Orta-Yumuşak';
      level = ['developing', 'intermediate', 'advanced'];
      styles = ['off_speed', 'control_block'];
    } else if (rType === 'classic') {
      speed = 65; spin = 80; control = 91; hardnessDeg = 38; hardnessLabel = 'Yumuşak';
      level = ['beginner', 'developing'];
      styles = ['allround', 'control_block'];
    } else if (isSoft) {
      speed = 81; spin = 88; control = 87; hardnessDeg = 42; hardnessLabel = 'Orta-Yumuşak';
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['allround', 'off_spin', 'control_block'];
    } else if (isHard) {
      speed = 92; spin = 94; control = 76; hardnessDeg = 49; hardnessLabel = 'Orta-Sert';
      level = ['intermediate', 'advanced'];
      styles = ['off_spin', 'off_speed'];
    }

    return {
      type: rType,
      typeLabel: typeLabel,
      speed: speed,
      spin: spin,
      control: control,
      hardnessDeg: hardnessDeg,
      hardnessLabel: hardnessLabel,
      throwAngle: rType === 'short_pips' || rType === 'long_pips' || rType === 'anti' ? 'Düşük' : 'Orta-Yüksek',
      idealSide: (rType === 'long_pips' || rType === 'anti') ? ['bh'] : (rType === 'chinese_tacky' ? ['fh'] : ['fh', 'bh']),
      level: level,
      styles: styles
    };
  }

  function getAvailableThicknesses(rubber) {
    if (!rubber) return ['2.0 mm'];
    if (Array.isArray(rubber.availableThicknesses) && rubber.availableThicknesses.length) {
      return rubber.availableThicknesses.slice();
    }

    var n = toAsciiLower(rubber.name || '');
    var b = toAsciiLower(rubber.brand || '');
    var rType = rubber.type || 'esn';

    // Model & Seri Bazlı Gerçek Üretici Sünger Kalınlıkları
    if (n.indexOf('zyre') !== -1) {
      return ['2.5 mm', '2.7 mm'];
    }
    if (n.indexOf('dignics') !== -1 || n.indexOf('glayzer') !== -1) {
      return ['1.9 mm', '2.1 mm'];
    }
    if (n.indexOf('tenergy') !== -1 || n.indexOf('rozena') !== -1 || n.indexOf('impartial') !== -1 || /flarestorm|challenger|raystorm/.test(n)) {
      return ['1.7 mm', '1.9 mm', '2.1 mm'];
    }
    if (n.indexOf('sriver') !== -1) {
      return ['1.5 mm', '1.7 mm', '1.9 mm', '2.1 mm', 'Max'];
    }
    if (n.indexOf('feint') !== -1) {
      if (n.indexOf('iii') !== -1 || n.indexOf('long 3') !== -1) return ['OX (Süngersiz)', '0.5 mm', '1.1 mm', '1.3 mm'];
      return ['OX (Süngersiz)', '0.5 mm', '1.1 mm', '1.3 mm'];
    }
    if (n.indexOf('super anti') !== -1) {
      return ['1.5 mm', '1.9 mm'];
    }

    if (n.indexOf('evolution') !== -1 || /\b(mx-p|mxp|el-p|elp|fx-p|fxp|mx-s|mxs|el-s|els|fx-s|mx-d)\b/.test(n)) {
      return ['1.7–1.8 mm', '1.9–2.0 mm', '2.1–2.2 mm'];
    }
    if (n.indexOf('hybrid k3') !== -1) {
      return ['2.0 mm', 'Max'];
    }
    if (n.indexOf('hybrid mk') !== -1) {
      return ['1.8 mm', '2.0 mm', 'Max'];
    }
    if (n.indexOf('aurus') !== -1) {
      return ['1.7 mm', '1.9 mm', '2.1 mm'];
    }
    if (n.indexOf('grass d') !== -1 || n.indexOf('grass dtecs') !== -1) {
      return ['OX (Süngersiz)', '0.5 mm', '0.9 mm', '1.2 mm', '1.6 mm'];
    }
    if (n.indexOf('speedy soft') !== -1) {
      return ['1.5 mm', '2.0 mm'];
    }

    if (n.indexOf('vega lpo') !== -1) {
      return ['OX (Süngersiz)', '0.6 mm', '1.0 mm'];
    }
    if (n.indexOf('vega') !== -1) {
      return ['1.8 mm', '2.0 mm', 'Max'];
    }
    if (n.indexOf('omega vii') !== -1 || n.indexOf('omega 7') !== -1 || n.indexOf('omega viii') !== -1) {
      if (n.indexOf('euro') !== -1) return ['1.8 mm', '2.0 mm', 'Max'];
      return ['2.0 mm', 'Max'];
    }
    if (n.indexOf('jekyll') !== -1) {
      if (n.indexOf('v47') !== -1 || n.indexOf('47') !== -1) return ['1.9 mm', '2.1 mm'];
      return ['2.1 mm'];
    }

    if (n.indexOf('hurricane') !== -1 || n.indexOf('skyline') !== -1) {
      return ['2.1 mm', '2.15 mm', '2.2 mm'];
    }
    if (n.indexOf('gold arc') !== -1) {
      return ['2.0 mm', 'Max'];
    }
    if (n.indexOf('cloud') !== -1) {
      return ['OX (Süngersiz)', '1.0 mm'];
    }

    if (n.indexOf('rakza z') !== -1) {
      return ['2.0 mm', 'Max'];
    }
    if (n.indexOf('rakza') !== -1) {
      return ['1.8 mm', '2.0 mm', 'Max'];
    }
    if (n.indexOf('mark v') !== -1) {
      return ['1.5 mm', '1.8 mm', '2.0 mm', 'Max'];
    }

    if (n.indexOf('bluestorm') !== -1) {
      return ['1.9 mm', '2.1 mm', 'Max+'];
    }
    if (n.indexOf('bluegrip c') !== -1) {
      return ['2.0 mm', 'Max'];
    }
    if (n.indexOf('bluegrip') !== -1 || n.indexOf('bluefire') !== -1 || n.indexOf('baracuda') !== -1 || n.indexOf('acuda') !== -1) {
      return ['1.8 mm', '2.0 mm', 'Max'];
    }

    if (n.indexOf('dna platinum') !== -1) {
      if (/\bh\b|xh/.test(n)) return ['2.1 mm', '2.3 mm'];
      return ['1.9 mm', '2.1 mm', '2.3 mm'];
    }
    if (n.indexOf('dna pro') !== -1) {
      return ['1.7 mm', '1.9 mm', '2.1 mm'];
    }
    if (n.indexOf('mantra') !== -1) {
      return ['1.9 mm', '2.1 mm'];
    }

    if (n.indexOf('fastarc') !== -1 || n.indexOf('hammond z2') !== -1) {
      return ['1.8 mm', '2.0 mm', 'Max'];
    }

    if (n.indexOf('rasanter') !== -1) {
      if (/50|53/.test(n)) return ['2.0 mm', '2.3 mm'];
      return ['1.7 mm', '2.0 mm', '2.3 mm'];
    }
    if (n.indexOf('hexer') !== -1) {
      return ['1.7 mm', '1.9 mm', '2.1 mm'];
    }

    if (n.indexOf('nexxus') !== -1) {
      return ['1.9 mm', '2.1 mm', 'Maxx'];
    }
    if (n.indexOf('hype') !== -1) {
      return ['1.7 mm', '1.9 mm', '2.1 mm'];
    }

    if (n.indexOf('dynaryz') !== -1) {
      return ['2.0 mm', 'Max+'];
    }
    if (n.indexOf('rhyzen') !== -1) {
      return ['1.8 mm', '2.0 mm', 'Max'];
    }

    if (n.indexOf('v>15') !== -1 || n.indexOf('v15') !== -1) {
      return ['2.0 mm', 'Max'];
    }
    if (n.indexOf('spectol') !== -1) {
      return ['1.6 mm', '1.8 mm', '2.0 mm', 'Max'];
    }
    if (n.indexOf('curl p') !== -1) {
      return ['OX (Süngersiz)', '0.5 mm', '1.0 mm', '1.5 mm'];
    }

    if (n.indexOf('ak47') !== -1 || n.indexOf('ak 47') !== -1) {
      return ['2.2 mm'];
    }
    if (n.indexOf('mercury') !== -1 || n.indexOf('rapid soft') !== -1) {
      return ['1.8 mm', '2.0 mm', '2.2 mm'];
    }
    if (n.indexOf('729 fx') !== -1) {
      return ['1.5 mm', '1.8 mm', '2.0 mm', '2.2 mm'];
    }
    if (n.indexOf('battle') !== -1) {
      return ['2.1 mm'];
    }
    if (n.indexOf('big dipper') !== -1 || n.indexOf('moon speed') !== -1 || n.indexOf('jupiter') !== -1) {
      return ['2.1 mm', '2.2 mm'];
    }
    if (n.indexOf('neptune') !== -1) {
      return ['OX (Süngersiz)', '0.7 mm'];
    }
    if (/\babs\b|a\.b\.s/.test(n)) {
      return ['2.1 mm', '2.3 mm', '2.5 mm'];
    }
    if (n.indexOf('killer') !== -1 || n.indexOf('aggressor') !== -1) {
      return ['1.3 mm', '1.5 mm', '1.8 mm', '2.0 mm'];
    }
    if (n.indexOf('waran') !== -1) {
      return ['1.5 mm', '1.8 mm', '2.0 mm'];
    }

    // Genel Tür Bazlı Gerçekçi Yedekler
    if (rType === 'long_pips') return ['OX (Süngersiz)', '0.5 mm', '1.0 mm'];
    if (rType === 'short_pips') return ['1.5 mm', '1.8 mm', '2.0 mm'];
    if (rType === 'anti') return ['1.5 mm', '1.9 mm', '2.1 mm'];
    if (rType === 'chinese_tacky') return ['2.1 mm', '2.15 mm', '2.2 mm'];
    if (rType === 'hybrid') return ['2.0 mm', '2.1 mm', 'Max'];
    if (rType === 'classic') return ['1.5 mm', '1.8 mm', '2.0 mm'];
    if (b === 'butterfly') return ['1.7 mm', '1.9 mm', '2.1 mm'];
    return ['1.8 mm', '2.0 mm', 'Max'];
  }

  function getDefaultThickness(rubber, level) {
    var list = getAvailableThicknesses(rubber);
    if (!list.length) return '2.0 mm';
    if (rubber && rubber.recommendedThickness && rubber.recommendedThickness[level || 'intermediate']) {
      var pref = rubber.recommendedThickness[level || 'intermediate'];
      if (list.indexOf(pref) !== -1) return pref;
    }
    if (level === 'beginner') return list[0];
    if (level === 'advanced') return list[list.length - 1];
    return list[Math.min(list.length - 1, Math.floor(list.length / 2))];
  }

  var STORE_PRIORITY = { masatenisi_com: 3, spinspor: 2, detaspor: 1 };

  function sortThicknesses(list) {
    return list.slice().sort(function (a, b) {
      function score(t) {
        if (/^OX/i.test(t)) return -1;
        if (/max/i.test(t)) return 99;
        var m = String(t).match(/(\d+(?:\.\d+)?)/);
        return m ? parseFloat(m[1]) : 50;
      }
      return score(a) - score(b);
    });
  }

  function toArray(val) {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string' && val) return [val];
    return [];
  }

  function mergeStoreSpecs(prod, newSpecs, storeId) {
    if (!newSpecs) return false;
    var prio = STORE_PRIORITY[storeId] || 1;
    if (!prod._specPrio) prod._specPrio = {};
    var changed = false;

    function takeScalar(key, val) {
      if (val === undefined || val === null || val === '') return;
      var curPrio = prod._specPrio[key] || 0;
      if (!prod._mergedSpecs) prod._mergedSpecs = {};
      if (prod._mergedSpecs[key] === undefined || prio >= curPrio) {
        prod._mergedSpecs[key] = val;
        prod._specPrio[key] = prio;
        changed = true;
      }
    }

    takeScalar('speedClass', newSpecs.speedClass);
    takeScalar('plies', newSpecs.plies);
    takeScalar('composition', newSpecs.composition);
    takeScalar('compositionLabel', newSpecs.compositionLabel);
    takeScalar('katmanRaw', newSpecs.katmanRaw);
    takeScalar('weightG', newSpecs.weightG);
    takeScalar('hardness', newSpecs.hardness);
    takeScalar('hardnessDeg', newSpecs.hardnessDeg);

    if (!prod._mergedSpecs) prod._mergedSpecs = {};
    var handlesList = toArray(newSpecs.handles);
    if (handlesList.length) {
      var curH = prod._mergedSpecs.handles || [];
      handlesList.forEach(function (h) {
        if (curH.indexOf(h) === -1) { curH.push(h); changed = true; }
      });
      prod._mergedSpecs.handles = curH;
    }
    var thickList = toArray(newSpecs.thicknesses);
    if (thickList.length) {
      var curT = prod._mergedSpecs.thicknesses || [];
      thickList.forEach(function (t) {
        if (curT.indexOf(t) === -1) { curT.push(t); changed = true; }
      });
      prod._mergedSpecs.thicknesses = sortThicknesses(curT);
    }
    return changed;
  }

  function applyBladeSpecsToProduct(prod) {
    var sp = prod._mergedSpecs;
    if (!sp) return;
    if (sp.speedClass) prod.speedClass = sp.speedClass;
    if (sp.plies) prod.plies = sp.plies;
    if (sp.composition) prod.composition = sp.composition;
    if (sp.compositionLabel) prod.compositionLabel = sp.compositionLabel;
    if (sp.weightG) prod.weightG = sp.weightG;
    if (sp.hardness) prod.hardness = sp.hardness;
    if (Array.isArray(sp.handles) && sp.handles.length) prod.handles = sp.handles.slice();

    var isAnyCarbon = prod.composition === 'inner_carbon' || prod.composition === 'outer_carbon';
    var isInnerCarbon = prod.composition === 'inner_carbon';
    var isSevenOrMore = (prod.plies || 5) >= 7 && !isAnyCarbon;
    var sc = prod.speedClass || 'OFF';

    var speed = 83, control = 81, feel = 85;
    var level = ['developing', 'intermediate', 'advanced'];
    var styles = ['off_spin', 'off_speed'];

    if (sc === 'DEF') {
      speed = isAnyCarbon ? 56 : 48; control = 93; feel = 90;
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['defensive', 'control_block'];
    } else if (sc === 'ALL') {
      speed = 61; control = 92; feel = 90;
      level = ['beginner', 'developing'];
      styles = ['allround', 'control_block'];
    } else if (sc === 'ALL+') {
      speed = 68; control = 88; feel = 87;
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['allround', 'off_spin'];
    } else if (sc === 'OFF-') {
      speed = isAnyCarbon ? 81 : 78; control = 85; feel = 87;
      level = ['developing', 'intermediate'];
      styles = ['off_spin', 'allround'];
    } else if (sc === 'OFF+') {
      speed = 94; control = 70; feel = 77;
      level = ['advanced'];
      styles = ['off_speed', 'off_spin'];
    } else {
      speed = isAnyCarbon ? (isInnerCarbon ? 88 : 91) : (isSevenOrMore ? 85 : 83);
      control = isAnyCarbon ? (isInnerCarbon ? 81 : 76) : 81;
      feel = isInnerCarbon ? 86 : (isAnyCarbon ? 79 : 85);
      level = isAnyCarbon ? ['intermediate', 'advanced'] : ['developing', 'intermediate', 'advanced'];
      styles = ['off_spin', 'off_speed'];
    }

    prod.speed = speed;
    prod.control = control;
    prod.feel = feel;
    prod.level = level;
    prod.styles = styles;
    prod.summary = prod.brand + ' marka, ' + sc + ' hız sınıfında ' + String(prod.compositionLabel || '').toLowerCase() + ' masa tenisi tahtası.';
    prod.pros = [prod.compositionLabel + ' yapısı', sc + ' sınıfı oyun dengesi'];
    prod.bestFor = sc + ' hız sınıfında ' + prod.brand + ' tahta arayan oyuncular.';
    prod.officialSpecs = prod.officialSpecs || { bladeSize: 'Standart', origin: '-' };
    prod.officialSpecs.plyWood = sp.katmanRaw
      ? (prod.compositionLabel + ' (' + sp.katmanRaw + ')')
      : prod.compositionLabel;
    prod.communityRatings = prod.communityRatings || {};
    prod.communityRatings.revspinSpeed = Number((speed / 10).toFixed(1));
    prod.communityRatings.revspinControl = Number((control / 10).toFixed(1));
    prod.communityRatings.revspinFeel = Number((feel / 10).toFixed(1));
    prod.communityRatings.stiffness = isAnyCarbon && !isInnerCarbon ? 7.4 : (sc === 'DEF' || sc === 'ALL' ? 4.8 : 5.8);
    prod.communityRatings.forumConsensus = 'Teknik profili mağaza teknik tablosu (' + sc + ' / ' + prod.compositionLabel + (prod.weightG ? ' / ' + prod.weightG + ' g' : '') + ') ile doğrulanmıştır.';
    prod.coachNote = 'Model sınıfına (' + sc + ') uygun kalınlıkta lastiklerle kombinlemen önerilir.';
    prod.pairedWith = sc === 'DEF'
      ? ['victas-curl-p1v', 'butterfly-feint-long-3', 'xiom-vega-europe']
      : (sc === 'ALL' || sc === 'ALL+'
        ? ['xiom-vega-intro', 'xiom-vega-europe', 'butterfly-rozena']
        : ['xiom-vega-pro', 'yasaka-rakza-7', 'butterfly-glayzer']);
  }

  function applyRubberSpecsToProduct(prod) {
    var sp = prod._mergedSpecs;
    if (!sp) return;
    if (sp.hardness) prod.hardnessLabel = sp.hardness;
    if (sp.hardnessDeg) prod.hardnessDeg = sp.hardnessDeg;

    var rType = prod.type || 'esn';
    if (rType === 'esn' || rType === 'hybrid' || rType === 'chinese_tacky' || rType === 'classic') {
      var sc = sp.speedClass;
      if (sc === 'DEF' || sc === 'ALL') {
        prod.speed = 70; prod.spin = 83; prod.control = 90;
        prod.level = ['beginner', 'developing', 'intermediate'];
        prod.styles = ['allround', 'control_block'];
      } else if (sc === 'ALL+') {
        prod.speed = 76; prod.spin = 85; prod.control = 88;
        prod.level = ['beginner', 'developing', 'intermediate'];
        prod.styles = ['allround', 'off_spin', 'control_block'];
      } else if (sc === 'OFF-') {
        prod.speed = 81; prod.spin = 88; prod.control = 85;
        prod.level = ['developing', 'intermediate'];
        prod.styles = ['off_spin', 'allround'];
      } else if (sc === 'OFF') {
        prod.speed = 87; prod.spin = 90; prod.control = 81;
        prod.level = ['developing', 'intermediate', 'advanced'];
        prod.styles = ['off_spin', 'off_speed'];
      } else if (sc === 'OFF+') {
        prod.speed = 93; prod.spin = 93; prod.control = 75;
        prod.level = ['intermediate', 'advanced'];
        prod.styles = ['off_spin', 'off_speed'];
      }
      if (prod.hardnessLabel === 'Yumuşak') {
        prod.speed = Math.max(60, prod.speed - 2);
        prod.control = Math.min(95, prod.control + 2);
      } else if (prod.hardnessLabel === 'Sert') {
        prod.speed = Math.min(97, prod.speed + 2);
        prod.control = Math.max(65, prod.control - 2);
      }
    }

    var nLower = toAsciiLower(prod.name || '');
    var hasHardManufacturerSpec = /zyre|dignics|glayzer|tenergy|rozena/.test(nLower);
    if (!hasHardManufacturerSpec && Array.isArray(sp.thicknesses) && sp.thicknesses.length) {
      if (sp.thicknesses.length >= 2) {
        prod.availableThicknesses = sortThicknesses(sp.thicknesses);
      } else {
        var baseList = getAvailableThicknesses(Object.assign({}, prod, { availableThicknesses: null }));
        sp.thicknesses.forEach(function (t) {
          if (baseList.indexOf(t) === -1) baseList.push(t);
        });
        prod.availableThicknesses = sortThicknesses(baseList);
      }
    } else {
      prod.availableThicknesses = getAvailableThicknesses(Object.assign({}, prod, { availableThicknesses: null }));
    }

    var availT = prod.availableThicknesses;
    prod.recommendedThickness = {
      beginner: availT[0],
      developing: availT[Math.min(availT.length - 1, Math.floor(availT.length / 2))],
      intermediate: availT[Math.min(availT.length - 1, Math.floor(availT.length / 2))],
      advanced: availT[availT.length - 1]
    };

    prod.pros = [prod.typeLabel + ' karakteri', prod.hardnessLabel + ' sünger dengesi'];
    prod.officialSpecs = prod.officialSpecs || { technology: prod.typeLabel, origin: '-' };
    prod.officialSpecs.spongePore = prod.hardnessDeg ? (prod.hardnessLabel + ' (' + prod.hardnessDeg + '°)') : prod.hardnessLabel;
    prod.communityRatings = prod.communityRatings || {};
    prod.communityRatings.revspinSpeed = Number((prod.speed / 10).toFixed(1));
    prod.communityRatings.revspinSpin = Number((prod.spin / 10).toFixed(1));
    prod.communityRatings.revspinControl = Number((prod.control / 10).toFixed(1));
    prod.communityRatings.forumConsensus = 'Teknik profili mağaza teknik tablosu (' + prod.typeLabel + ' / ' + prod.hardnessLabel + ') ile doğrulanmıştır.';
  }

  function addOfferToProduct(target, item, storeName) {
    if (!target.offers) target.offers = [];
    var storeId = item.storeId || 'masatenisi_com';
    var existing = target.offers.find(function (o) { return o.storeId === storeId; });
    if (existing) {
      if (item.priceTry > 0 && (!existing.priceTry || item.priceTry < existing.priceTry)) {
        existing.priceTry = item.priceTry;
        existing.url = item.url;
      }
      return;
    }
    target.offers.push({
      storeId: storeId,
      storeName: storeName,
      url: item.url,
      priceTry: item.priceTry || 0,
      inStock: item.inStock !== false
    });
  }

  function finalizeOffers(list) {
    list.forEach(function (prod) {
      if (prod.offers && prod.offers.length) {
        var priced = prod.offers.filter(function (o) { return o.priceTry > 0 && o.inStock !== false; });
        if (!priced.length) priced = prod.offers.filter(function (o) { return o.priceTry > 0; });
        if (priced.length) {
          priced.sort(function (a, b) { return a.priceTry - b.priceTry; });
          prod.priceTry = priced[0].priceTry;
          prod.priceTier = inferTier(prod.priceTry);
        }
        prod.inStock = prod.offers.some(function (o) { return o.inStock !== false; });
      }
    });
  }

  function buildMerged() {
    var baseBlades = (window.RaketPusula.BLADES || []).map(function (b) {
      return Object.assign({}, b, {
        brand: cleanBrand(b.brand),
        inStock: true,
        isSynced: false,
        isNewlySynced: false,
        offers: []
      });
    });
    var baseRubbers = (window.RaketPusula.RUBBERS || []).map(function (r) {
      var copy = Object.assign({}, r, {
        brand: cleanBrand(r.brand),
        inStock: true,
        isSynced: false,
        isNewlySynced: false,
        offers: []
      });
      copy.availableThicknesses = getAvailableThicknesses(copy);
      return copy;
    });

    var syncData = window.RaketPusula.SYNCED_CATALOG || { items: [] };
    var syncedItems = Array.isArray(syncData.items) ? syncData.items : [];

    var bladeByKey = {};
    baseBlades.forEach(function (b) {
      bladeByKey[normalizeKey(b.brand, b.name)] = b;
      bladeByKey[normalizeKey('', b.name)] = b;
    });

    // Mağaza isimlendirme varyasyonları için ek anahtar eşleşmeleri
    var bladeAliases = {
      'donicoriginaltruecarbon': 'donic-ovtcharov-true-carbon',
      'stigaclipper': 'stiga-clipper',
      'stigaclipperwood': 'stiga-clipper',
      'butterflyinnerforcelayeralc': 'butterfly-innerforce-alc',
      'butterflyinnerforcealc': 'butterfly-innerforce-alc',
      'butterflyharimotoalc': 'butterfly-harimoto-innerforce-alc',
      'yasakamalinxextraoffensive': 'yasaka-ma-lin-extra-offensive',
      'yasakamalinyaeo': 'yasaka-ma-lin-extra-offensive'
    };
    Object.keys(bladeAliases).forEach(function (ak) {
      var found = baseBlades.find(function (b) { return b.id === bladeAliases[ak]; });
      if (found && !bladeByKey[ak]) bladeByKey[ak] = found;
    });

    var rubberByKey = {};
    baseRubbers.forEach(function (r) {
      rubberByKey[normalizeKey(r.brand, r.name)] = r;
      rubberByKey[normalizeKey('', r.name)] = r;
    });

    var extraBladesByKey = {};
    var extraRubbersByKey = {};

    syncedItems.forEach(function (item) {
      if (!item || !item.name || !item.url) return;
      var brand = cleanBrand(item.brand);
      var storeName = item.storeName || (item.storeId === 'detaspor' ? 'Deta Spor' : item.storeId === 'spinspor' ? 'Spin Spor' : 'Masatenisi.com');
      var k1 = normalizeKey(brand, item.name);
      var k2 = normalizeKey('', item.name);
      var isBlade = item.category === 'blade';

      if (isBlade) {
        var matchB = bladeByKey[k1] || bladeByKey[k2] || extraBladesByKey[k1];
        if (matchB) {
          addOfferToProduct(matchB, item, storeName);
          matchB.isSynced = true;
          if (matchB.isNewlySynced) {
            if (item.specs && mergeStoreSpecs(matchB, item.specs, item.storeId)) {
              applyBladeSpecsToProduct(matchB);
            }
          } else if (item.specs && toArray(item.specs.handles).length && (!matchB.handles || !matchB.handles.length)) {
            matchB.handles = toArray(item.specs.handles);
          }
        } else {
          var bp = inferBladeProfile(item.name);
          var bladePaired = bp.speedClass === 'DEF'
            ? ['victas-curl-p1v', 'butterfly-feint-long-3', 'xiom-vega-europe']
            : (bp.speedClass === 'ALL' || bp.speedClass === 'ALL+'
              ? ['xiom-vega-intro', 'xiom-vega-europe', 'butterfly-rozena']
              : ['xiom-vega-pro', 'yasaka-rakza-7', 'butterfly-glayzer']);

          var newB = {
            id: item.id || ('mt-blade-' + k1.slice(0, 28)),
            name: item.name,
            brand: brand,
            speedClass: bp.speedClass,
            composition: bp.composition,
            compositionLabel: bp.compositionLabel,
            plies: bp.plies,
            weightG: bp.plies <= 3 ? 82 : (bp.plies >= 9 ? 93 : 87),
            thicknessMm: 6.0,
            speed: bp.speed,
            control: bp.control,
            feel: bp.feel,
            hardness: bp.hardness,
            level: bp.level,
            styles: bp.styles,
            handles: bp.handles,
            priceTry: item.priceTry || 2000,
            priceTier: inferTier(item.priceTry),
            summary: brand + ' marka, ' + bp.speedClass + ' hız sınıfında ' + bp.compositionLabel.toLowerCase() + ' masa tenisi tahtası.',
            pros: [bp.compositionLabel + ' yapısı', bp.speedClass + ' sınıfı oyun dengesi'],
            cons: ['Ayrıntılı topluluk/antrenör değerlendirmesi henüz eklenmedi'],
            bestFor: bp.speedClass + ' hız sınıfında ' + brand + ' tahta arayan oyuncular.',
            officialSpecs: { plyWood: bp.compositionLabel, bladeSize: 'Standart', origin: '-' },
            communityRatings: {
              revspinSpeed: Number((bp.speed / 10).toFixed(1)),
              revspinControl: Number((bp.control / 10).toFixed(1)),
              revspinFeel: Number((bp.feel / 10).toFixed(1)),
              stiffness: 5.8,
              reviewVolume: 0,
              forumConsensus: 'Teknik profili model adı ve sınıfına (' + bp.speedClass + ' / ' + bp.compositionLabel + ') göre belirlenmiştir.'
            },
            coachNote: 'Model sınıfına (' + bp.speedClass + ') uygun kalınlıkta lastiklerle kombinlemen önerilir.',
            pairedWith: bladePaired,
            offers: [],
            inStock: item.inStock !== false,
            isSynced: true,
            isNewlySynced: true
          };
          if (item.specs && mergeStoreSpecs(newB, item.specs, item.storeId)) {
            applyBladeSpecsToProduct(newB);
          }
          addOfferToProduct(newB, item, storeName);
          extraBladesByKey[k1] = newB;
          baseBlades.push(newB);
        }
      } else {
        var matchR = rubberByKey[k1] || rubberByKey[k2] || extraRubbersByKey[k1];
        if (matchR) {
          addOfferToProduct(matchR, item, storeName);
          matchR.isSynced = true;
          if (matchR.isNewlySynced && item.specs && mergeStoreSpecs(matchR, item.specs, item.storeId)) {
            applyRubberSpecsToProduct(matchR);
          }
        } else {
          var rp = inferRubberProfile(item.name, item.category);
          var rubberPaired = (rp.type === 'long_pips' || rp.type === 'anti')
            ? ['victas-koji-matsushita', 'butterfly-diode-v', 'yinhe-980']
            : (rp.type === 'short_pips'
              ? ['stiga-clipper', 'sanwei-fextra-7', 'butterfly-balsa-carbo-x5']
              : ['yasaka-sweden-extra', 'butterfly-primorac', 'tibhar-stratus-pw']);

          var newR = {
            id: item.id || ('mt-rubber-' + k1.slice(0, 28)),
            name: item.name,
            brand: brand,
            type: rp.type,
            typeLabel: rp.typeLabel,
            speed: rp.speed,
            spin: rp.spin,
            control: rp.control,
            hardnessDeg: rp.hardnessDeg,
            hardnessLabel: rp.hardnessLabel,
            throwAngle: rp.throwAngle,
            idealSide: rp.idealSide,
            level: rp.level,
            styles: rp.styles,
            recommendedThickness: {},
            priceTry: item.priceTry || 1800,
            priceTier: inferTier(item.priceTry),
            summary: brand + ' marka, ' + rp.typeLabel.toLowerCase() + ' kategorisinde masa tenisi lastiği.',
            pros: [rp.typeLabel + ' karakteri', rp.hardnessLabel + ' sünger dengesi'],
            cons: ['Ayrıntılı topluluk/antrenör değerlendirmesi henüz eklenmedi'],
            bestFor: rp.typeLabel + ' sınıfında ' + brand + ' seçeneği arayan oyuncular.',
            officialSpecs: { technology: rp.typeLabel, origin: '-', spongePore: rp.hardnessLabel },
            communityRatings: {
              revspinSpeed: Number((rp.speed / 10).toFixed(1)),
              revspinSpin: Number((rp.spin / 10).toFixed(1)),
              revspinControl: Number((rp.control / 10).toFixed(1)),
              throwRating: 6.8,
              durability: 8.2,
              reviewVolume: 0,
              forumConsensus: 'Teknik profili model türüne (' + rp.typeLabel + ') göre belirlenmiştir.'
            },
            coachNote: 'Sünger kalınlığını bu lastik için üretilen seçenekler arasından seviyene göre belirle.',
            pairedWith: rubberPaired,
            offers: [],
            inStock: item.inStock !== false,
            isSynced: true,
            isNewlySynced: true
          };
          var availT = getAvailableThicknesses(newR);
          newR.availableThicknesses = availT;
          newR.recommendedThickness = {
            beginner: availT[0],
            developing: availT[Math.min(availT.length - 1, Math.floor(availT.length / 2))],
            intermediate: availT[Math.min(availT.length - 1, Math.floor(availT.length / 2))],
            advanced: availT[availT.length - 1]
          };
          if (item.specs && mergeStoreSpecs(newR, item.specs, item.storeId)) {
            applyRubberSpecsToProduct(newR);
          }
          addOfferToProduct(newR, item, storeName);
          extraRubbersByKey[k1] = newR;
          baseRubbers.push(newR);
        }
      }
    });

    finalizeOffers(baseBlades);
    finalizeOffers(baseRubbers);

    _cachedBlades = baseBlades;
    _cachedRubbers = baseRubbers;
  }

  function ensureBuilt() {
    if (!_cachedBlades || !_cachedRubbers) buildMerged();
  }

  function getBlades() {
    ensureBuilt();
    return _cachedBlades;
  }

  function getRubbers() {
    ensureBuilt();
    return _cachedRubbers;
  }

  function getById(kind, id) {
    var list = (kind === 'blade' || kind === 'blades') ? getBlades() : getRubbers();
    return list.find(function (x) { return x.id === id; }) || null;
  }

  function getAllBrands(kind) {
    var list = kind === 'all' ? getBlades().concat(getRubbers()) : (kind === 'blades' ? getBlades() : getRubbers());
    var seen = {};
    var out = [];
    list.forEach(function (x) {
      if (x.brand && !seen[x.brand]) {
        seen[x.brand] = true;
        out.push(x.brand);
      }
    });
    return out.sort();
  }

  function getSyncStatus() {
    ensureBuilt();
    var syncData = window.RaketPusula.SYNCED_CATALOG || {};
    var curatedCount = (window.RaketPusula.BLADES || []).length + (window.RaketPusula.RUBBERS || []).length;
    return {
      lastUpdated: syncData.lastUpdated || null,
      source: syncData.source || '3 Mağaza',
      totalSynced: syncData.totalSynced || 0,
      curatedCount: curatedCount,
      bladeCount: _cachedBlades.length,
      rubberCount: _cachedRubbers.length,
      brandCount: getAllBrands('all').length
    };
  }

  return {
    getBlades: getBlades,
    getRubbers: getRubbers,
    getById: getById,
    getAllBrands: getAllBrands,
    getSyncStatus: getSyncStatus,
    getAvailableThicknesses: getAvailableThicknesses,
    getDefaultThickness: getDefaultThickness
  };
})();
