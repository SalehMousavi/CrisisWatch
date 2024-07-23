// Intended to get list of crises it gets an input country
// Look for API
export let loaded = false;

export async function getCrisis(country) {
    let link = 'https://api.reliefweb.int/v1/reports?appname=apidoc&filter[field]=country&filter[value]=<' + country + '>';
    //console.log(link);
    try {
        const response = await fetch(link);
        const json = await response.json();
        const data = await json.data;
        const done = await findCrisis(data);
        if(done) {
            //console.log(crisisList);
            //console.log(idList);
        }
    } catch (error) {
        console.error('Error:', error);
    }
    return ({status: loaded,
            list: crisisList});
}

let idList = [];
let crisisList = [];

function parseInfo(body){
    let regex = /\*\*(.*?)\*\*/;
    let match = body.match(regex);
    
    let beginningText = match[0];
    if(match.includes("**Situation Overview & Humanitarian Needs**")) {
        console.log("Yes");
    }
    let beginIndex = body.indexOf(beginningText);
    //console.log(body);
    if(beginIndex == -1) {
        body = "Couldn't find Information";
    }
    else {
        body = body.slice(beginIndex+beginningText.length);
        let endIndex = body.indexOf("**");
        if(endIndex == -1) {
            endIndex = body.indexOf(".");
        }
        body = body.slice(0, endIndex);           
    }
    return body;
}


export async function findCrisis(data) {
    let unique = false;
    for(let entry of data) {
        const link = entry.href;
        try{
            const response = await fetch(link);
            const json = await response.json();
            const data = await json.data;
            //console.log(data);
            if(data.at(0)?.fields?.disaster_type) {
                if(!idList.includes(data.at(0).id)) {
                    idList.push(data.at(0).id);
                    unique = true;
                }
                else {
                    break;
                }
                //console.log(data.at(0).fields.body);
                for(let disaster of data.at(0)?.fields?.disaster_type) {
                    //console.log(disaster);
                    let filteredBody;
                    if(data.at(0).fields?.body) {
                        filteredBody = parseInfo(data.at(0).fields.body);
                    }
                    console.log(filteredBody);
                    crisisList.push({
                    name: disaster.name,
                    content: filteredBody
                    });
                }
            }
        }
        catch (error) {
            console.error('Error:', error);
        }
    }
    if(unique == false) {
        //console.log("unique", unique);
        loaded = true;
    }
    return true;
}
