function parsePace(s){
    let re = /(\d+)['m]?((\d+)["s]?)?/;
    var m = s.match(re);
    console.log("Match: " + m);
    if (m === null)
        return [0,0];
    var min = 0;
    var sec = 0;
    if (m[1] !== undefined)
        min = parseInt(m[1]);
    if (m[3] !== undefined)
        sec = parseInt(m[3]);
    return [min,sec];
}

var paceInput = document.getElementById('pace');
var durationPaceInput = document.getElementById('durationPace');
var durationInput = document.getElementById('duration');
var paceOutput = document.getElementById('pace-out');
var speedOutput = document.getElementById('speed-out');
var dists = document.getElementById('dists');
var durations = document.getElementById('durations');
var dist_to_cover = document.getElementById('distanceToCover');
var duration_goal = document.getElementById('durationGoal');
var pace_for_distance = document.getElementById('paceForDistance');

function round(x, n){
    tenn = Math.pow(10, n);
    return Math.round(x * tenn) / tenn;
}

function paceToSpeed(secPerKm){
    kmPerSec = 3600 / secPerKm;
    return round(kmPerSec, 2);
}

const divmod = (x, y) => [Math.floor(x / y), x % y];

function stringOfTime(t){
    t = Math.floor(t);
    out = "";
    [m,s] = divmod(t, 60);
    [h,m] = divmod(m, 60);
    if (h > 0) out += h + "h";
    if (h > 0 || m > 0) out += m + "m";
    if (h > 0 || m > 0 || s > 0) out += s + "s";
    return out;
}

function calcTime(d, pace){
    return d * pace;
}

function updateDists(pace){
    distances = [
        [0.1, "100m", 100],
        [0.2, "200m", 100],
        [0.4, "400m", 98],
        [0.8, "800m", 95],
        [1, "1000m", 90],
        [5, "5k", 90],
        [10, "10k", 90],
        [21.1, "Semi-marathon", 85],
        [42.2, "Marathon", 80],
    ];
    out = "";
    for (const dt of distances) {
        [d,t,prc] = dt;
        let p = (100/prc)*pace;
        out += t + ": " + stringOfTime(calcTime(d, p)) + " (at " + stringOfTime(p) + "/km, or " + paceToSpeed(p) + "km/h)<br>";
    }
    dists.innerHTML = out;

}

function update(){
    [min, sec] = parsePace(paceInput.value);
    paceOutput.innerHTML = min + "'" + sec + "\"";
    var p = min * 60 + sec;
    speedOutput.innerHTML = paceToSpeed(p);
    updateDists(min*60+sec);
    [dmin, dsec] = parsePace(durationInput.value);
    [min, sec] = parsePace(durationPaceInput.value);
    dist = round((dmin * 60 + dsec) / (min * 60 + sec), 2);
    durations.innerHTML = "En " + stringOfTime(dmin*60+dsec) + " at " + stringOfTime(min*60+sec) + "/km, je parcourrai " + dist + "km";
    [dmin, dsec] = parsePace(duration_goal.value);
    dist = dist_to_cover.value;
    pace = (dmin * 60 + dsec) / dist;
    pace_for_distance.innerHTML = "Il faut courir à " + stringOfTime(pace) + " pour couvrir " + dist + "km en " + stringOfTime(dmin * 60 + dsec);
 
}

paceInput.oninput = update;
durationInput.oninput = update;
durationPaceInput.oninput = update;
dist_to_cover.oninput = update;
duration_goal.oninput = update;
