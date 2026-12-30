// INITIAL HLSL BEGIN

#pragma warning( disable: 3081 3556 3557 3571 )
struct _sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct rm__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct std__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct std_rm__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct std_fp__sIncidentLight_0
{
    float3 _ucolor;
    float pad_0;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sIncidentLight_0
{
    float3 _ucolor;
    float pad_1;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct _sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(row_major)
struct rm__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(column_major)
struct std__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(row_major)
struct std_rm__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(column_major)
struct std_fp__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float pad_2;
    float3 _udirectSpecular;
    float pad_3;
    float3 _uindirectDiffuse;
    float pad_4;
    float3 _uindirectSpecular;
    float pad_5;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float pad_6;
    float3 _udirectSpecular;
    float pad_7;
    float3 _uindirectDiffuse;
    float pad_8;
    float3 _uindirectSpecular;
    float pad_9;
};
#pragma pack_matrix(column_major)
struct _sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(row_major)
struct rm__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(column_major)
struct std__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(row_major)
struct std_rm__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(column_major)
struct std_fp__sDirectionalLight_0
{
    float3 _udirection;
    float pad_10;
    float3 _ucolor;
    float pad_11;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sDirectionalLight_0
{
    float3 _udirection;
    float pad_12;
    float3 _ucolor;
    float pad_13;
};
#pragma pack_matrix(column_major)
struct _sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(row_major)
struct rm__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(column_major)
struct std__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(row_major)
struct std_rm__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(column_major)
struct std_fp__sHemisphereLight_0
{
    float3 _udirection;
    float pad_14;
    float3 _uskyColor;
    float pad_15;
    float3 _ugroundColor;
    float pad_16;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sHemisphereLight_0
{
    float3 _udirection;
    float pad_17;
    float3 _uskyColor;
    float pad_18;
    float3 _ugroundColor;
    float pad_19;
};
#pragma pack_matrix(column_major)
struct _sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(row_major)
struct rm__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(column_major)
struct std__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(row_major)
struct std_rm__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(column_major)
struct std_fp__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float pad_20;
    float3 _udiffuseContribution;
    float pad_21;
    float3 _uspecularColor;
    float pad_22;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float pad_23;
    float2 _udfg;
    float pad_24;
    float pad_25;
    float3 _umultiScatteringCompensation;
    float pad_26;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float pad_27;
    float3 _udiffuseContribution;
    float pad_28;
    float3 _uspecularColor;
    float pad_29;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float pad_30;
    float2 _udfg;
    float pad_31;
    float pad_32;
    float3 _umultiScatteringCompensation;
    float pad_33;
};
#pragma pack_matrix(column_major)
struct _sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(row_major)
struct rm__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(column_major)
struct std__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(row_major)
struct std_rm__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(column_major)
struct std_fp__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
    float pad_34;
    float pad_35;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
    float pad_36;
    float pad_37;
};
#pragma pack_matrix(column_major)
float float_ctor(bool x0)
{
    return float(x0);
}
float float_ctor_int(int x0)
{
    return float(x0);
}
float2 vec2_ctor(float x0, float x1)
{
    return float2(x0, x1);
}
float3 vec3_ctor(bool3 x0)
{
    return float3(x0);
}
float3 vec3_ctor(float x0)
{
    return float3(x0, x0, x0);
}
float3 vec3_ctor(float x0, float x1, float x2)
{
    return float3(x0, x1, x2);
}
float3 vec3_ctor(float x0, float2 x1)
{
    return float3(x0, x1);
}
float3 vec3_ctor(float2 x0, float x1)
{
    return float3(x0, x1);
}
float3 vec3_ctor(float3 x0)
{
    return float3(x0);
}
float3x3 mat3_ctor(float3 x0, float3 x1, float3 x2)
{
    return float3x3(x0, x1, x2);
}
float3x3 mat3_ctor(float4x4 x0)
{
    return float3x3(x0[0][0], x0[0][1], x0[0][2], x0[1][0], x0[1][1], x0[1][2], x0[2][0], x0[2][1], x0[2][2]);
}
float4 vec4_ctor(float2 x0, float2 x1)
{
    return float4(x0, x1);
}
float4 vec4_ctor(float3 x0, float x1)
{
    return float4(x0, x1);
}
int int_ctor(float x0)
{
    return int(x0);
}
int2 ivec2_ctor(float2 x0)
{
    return int2(x0);
}
int2 ivec2_ctor_int_int(int x0, int x1)
{
    return int2(x0, x1);
}
int3 ivec3_ctor(float3 x0)
{
    return int3(x0);
}
int4 ivec4_ctor_float4(float4 x0)
{
    return int4(x0);
}
// Uniforms

uniform float4x4 _uviewMatrix : register(c0);
uniform float3 _ucameraPosition : register(c4);
uniform bool _uisOrthographic : register(c5);
uniform float _utoneMappingExposure : register(c6);
uniform float4 _uuPresa : register(c7);
uniform float2 _uuSchermo : register(c8);
uniform float _uuScarto : register(c9);
uniform float _uuLineare : register(c10);
uniform float3 _udiffuse : register(c11);
uniform float3 _uemissive : register(c12);
uniform float _uopacity : register(c13);
uniform float _uuPassoStampa : register(c14);
uniform float _uenvMapIntensity : register(c15);
uniform float3x3 _uenvMapRotation : register(c16);
uniform float3 _ufogColor : register(c19);
uniform float _uuInsieme : register(c20);
uniform float3 _uuRay : register(c21);
uniform float3 _uuRimbalzo : register(c22);
uniform float3 _uuCubo[6] : register(c23);
uniform float4 _uuAria : register(c29);
uniform float4 _uuPiani : register(c30);
uniform float4 _uuMontiDove : register(c31);
uniform float4 _uuSuoloDove : register(c32);
uniform float4 _uuGiorno : register(c33);
uniform float4 _uuCase[4] : register(c34);
uniform float4 _uuLumi[8] : register(c38);
uniform float4 _uuLumiC[8] : register(c46);
uniform float3 _uuMateria : register(c54);
uniform float4 _uuFresca : register(c55);
uniform float4 _uuSpoglie[6] : register(c56);
uniform float3 _uuSoleV : register(c62);
uniform float2 _uuSoleA : register(c63);
uniform float _uuFine : register(c64);
uniform float4 _uuNubiDove : register(c65);
uniform float4 _uuNubiQ : register(c66);
uniform float _ufogDensity : register(c67);
uniform bool _ureceiveShadow : register(c68);
uniform float3 _uambientLightColor : register(c69);
uniform _sDirectionalLight_0 _udirectionalLights[2] : register(c70);
uniform _sHemisphereLight_0 _uhemisphereLights[1] : register(c74);
uniform _sDirectionalLightShadow_0 _udirectionalLightShadows[2] : register(c77);
uniform float _useraLume : register(c81);
static const uint _uossaT = 0;
static const uint _utinteT = 1;
static const uint _uscritte = 2;
static const uint _uuMonti = 3;
static const uint _uuSuolo = 4;
static const uint _uuPolvere = 5;
static const uint _uuCieloT = 6;
static const uint _uuNubi = 7;
static const uint _udfgLUT = 8;
uniform Texture2D<float4> textures2D[9] : register(t0);
uniform SamplerState samplers2D[9] : register(s0);
static const uint _uenvMap = 9;
static const uint textureIndexOffsetCube = 9;
static const uint samplerIndexOffsetCube = 9;
uniform TextureCube<float4> texturesCube[1] : register(t9);
uniform SamplerState samplersCube[1] : register(s9);
static const uint _urilievo = 10;
static const uint _umasch = 11;
static const uint _upelli = 12;
static const uint textureIndexOffset2DArray = 10;
static const uint samplerIndexOffset2DArray = 10;
uniform Texture2DArray<float4> textures2DArray[3] : register(t10);
uniform SamplerState samplers2DArray[3] : register(s10);
static const uint _udirectionalShadowMap[2] = {13, 14};
static const uint textureIndexOffset2D_comparison = 13;
static const uint samplerIndexOffset2D_comparison = 13;
uniform Texture2D textures2D_comparison[2] : register(t13);
uniform SamplerComparisonState samplers2D_comparison[2] : register(s13);
#define ANGLE_USES_DISCARD_REWRITING
#ifdef ANGLE_ENABLE_LOOP_FLATTEN
#define LOOP [loop]
#define FLATTEN [flatten]
#else
#define LOOP
#define FLATTEN
#endif
// Varyings
static  float3 _uvViewPosition = {0, 0, 0};
static nointerpolation float4 _uvFer = {0, 0, 0, 0};
static  float2 _uvUvp = {0, 0};
static  float3 _uvRest = {0, 0, 0};
static  float _uvCav = {0};
static nointerpolation float4 _uvChi = {0, 0, 0, 0};
static nointerpolation float _uvDis = {0};
static nointerpolation float _uvVia = {0};
static nointerpolation float4 _uvCopre = {0, 0, 0, 0};
static nointerpolation float _uvPortato = {0};
static nointerpolation float _uvBianca = {0};
static  float _uvFogDepth = {0};
static  float3 _uvFoschiaDir = {0, 0, 0};
static  float3 _uvNormal = {0, 0, 0};
static  float4 _uvDirectionalShadowCoord[2] = {0, 0, 0, 0, 0, 0, 0, 0};

static float4 out_pc_fragColor = {0, 0, 0, 0};
static float4 gl_FragCoord = float4(0, 0, 0, 0);
static bool gl_FrontFacing = false;

cbuffer DriverConstants : register(b1)
{
    float4 dx_ViewCoords : packoffset(c1);
    float2 dx_FragCoordOffset : packoffset(c3);
    float3 dx_DepthFront : packoffset(c2);
    float2 dx_ViewScale : packoffset(c3.z);
    uint dx_Misc : packoffset(c2.w);
    struct SamplerMetadata
    {
        int baseLevel;
        int wrapModes;
        int2 padding;
        int4 intBorderColor;
    };
    SamplerMetadata samplerMetadata[15] : packoffset(c4);
};

float4 gl_texture2D(uint samplerIndex, float2 t, float bias)
{
    return textures2D[samplerIndex].SampleBias(samplers2D[samplerIndex], float2(t.x, t.y), bias);
}

float4 gl_texture2DLod(uint samplerIndex, float2 t, float lod)
{
    return textures2D[samplerIndex].SampleLevel(samplers2D[samplerIndex], float2(t.x, t.y), lod);
}

float4 gl_texture2DFetch(uint samplerIndex, int2 t, int mip)
{
    return textures2D[samplerIndex].Load(int3(t.x, t.y, mip));
}

float4 gl_texture2DGrad(uint samplerIndex, float2 t, float2 ddx, float2 ddy)
{
    return textures2D[samplerIndex].SampleGrad(samplers2D[samplerIndex], float2(t.x, t.y), ddx, ddy);
}

float4 gl_textureCubeLod(uint samplerIndex, float3 t, float lod)
{
    const uint textureIndex = samplerIndex - textureIndexOffsetCube;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffsetCube;
    return texturesCube[textureIndex].SampleLevel(samplersCube[samplerArrayIndex], float3(t.x, t.y, t.z), lod);
}

float4 gl_texture2DArray(uint samplerIndex, float3 t)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].Sample(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z));
}

float4 gl_texture2DArray(uint samplerIndex, float3 t, float bias)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].SampleBias(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z), bias);
}

float4 gl_texture2DArrayGrad(uint samplerIndex, float3 t, float2 ddx, float2 ddy)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].SampleGrad(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z), ddx, ddy);
}

float gl_texture2D_comparisonLod(uint samplerIndex, float3 t, float lod)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2D_comparison;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2D_comparison;
    return textures2D_comparison[textureIndex].SampleCmp(samplers2D_comparison[samplerArrayIndex], float2(t.x, t.y), t.z);
}

#define GL_USES_FRAG_COORD
#define GL_USES_FRONT_FACING
float atan_emu(float y, float x)
{
    if(x == 0 && y == 0) x = 1;
    return atan2(y, x);
}


float mod_emu(float x, float y)
{
    return x - y * floor(x / y);
}


;
;
;
;
;
;
static float4 sc4d[4] = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
static float4 sc4e[4] = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
static float scf0 = {0};
static float scf1 = {0};
static float scf2 = {0};
static float scf3 = {0};
static float scf4 = {0};
static float3 scf5 = {0, 0, 0};
static float scf6 = {0};
static float scf7 = {0.0};
static float3 s1077 = {0, 0, 0};
static float s1078 = {0.0};
static float s1079 = {0};
static float s107a = {1.0};
static float s10ae = {1.0};
static float s10af = {1.0};
static float s10eb = {0.0};
float3 f_NeutralToneMapping(in float3 sbd9)
{
(sbd9 *= _utoneMappingExposure);
float sbdc = min(sbd9.x, min(sbd9.y, sbd9.z));
float s13d9 = {0};
if ((sbdc < 0.0799999982))
{
(s13d9 = (sbdc - ((6.25 * sbdc) * sbdc)));
}
else
{
(s13d9 = 0.0399999991);
}
float sbdd = s13d9;
(sbd9 -= sbdd);
float sbde = max(sbd9.x, max(sbd9.y, sbd9.z));
if ((sbde < 0.75999999))
{
return sbd9;
}
float sbdf = {0.24000001};
float sbe0 = (1.0 - ((sbdf * sbdf) / ((sbde + sbdf) - 0.75999999)));
(sbd9 *= (sbe0 / sbde));
float sbe1 = (1.0 - (1.0 / ((0.150000006 * (sbde - sbe0)) + 1.0)));
return lerp(sbd9, vec3_ctor(sbe0), sbe1);
}
float4 f_texture2D(const uint sbe6, in float2 sbe7)
{
return gl_texture2D(sbe6, sbe7, _uuScarto);
}
float3 f_curva_(in float3 sbed)
{
float3 sbf5 = (1.0 - smoothstep(0.0, 0.200000003, sbed));
float3 sbf6 = step(0.536000013, sbed);
float3 sbf7 = ((1.0 - sbf5) - sbf6);
return ((((0.200000003 * pow((max(sbed, 0.0) / 0.200000003), float3(1.15999997, 1.15999997, 1.15999997))) * sbf5) + (sbed * sbf7)) + ((1.0 - (0.463999987 * exp((-2.15517259 * (sbed - 0.536000013))))) * sbf6));
}
float3 f_CustomToneMapping(in float3 sbf9)
{
if ((_uuPresa.x < 0.5))
{
float3 sbfa = f_NeutralToneMapping(sbf9);
float sbfb = dot(sbfa, float3(0.212599993, 0.715200007, 0.0722000003));
(sbfa = max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(sbfb), sbfa, 1.09000003)));
(sbfa = lerp(sbfa, ((sbfa * sbfa) * (3.0 - (2.0 * sbfa))), 0.270000011));
return (sbfa * lerp(float3(0.954999983, 0.99000001, 1.05499995), float3(1.07200003, 1.00800002, 0.917999983), smoothstep(0.140000001, 0.720000029, sbfb)));
}
float3 sbfc = (sbf9 * _utoneMappingExposure);
float2 sbfd = ((gl_FragCoord.xy / _uuSchermo) - 0.5);
(sbfc *= (1.0 - ((_uuPresa.y * smoothstep(0.100000001, 0.600000024, (dot(sbfd, sbfd) * 1.14999998))) * 0.620000005)));
float sbfe = dot(sbfc, float3(0.212599993, 0.715200007, 0.0722000003));
float sbff = f_curva_(vec3_ctor(sbfe)).x;
float3 sc00 = lerp(f_curva_(sbfc), min(float3(1.0, 1.0, 1.0), (sbfc * (sbff / max(sbfe, 9.99999975e-05)))), 0.349999994);
float sc01 = dot(sc00, float3(0.212599993, 0.715200007, 0.0722000003));
(sc00 = max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(sc01), sc00, _uuPresa.w)));
(sc00 *= lerp(float3(0.985000014, 0.996999979, 1.01999998), float3(1.01199996, 1.00199997, 0.981999993), smoothstep(0.119999997, 0.699999988, sc01)));
float sc02 = (frac((52.9829178 * frac(dot((gl_FragCoord.xy + (floor((frac((_uuPresa.z * 64.0)) * 64.0)) * 5.58799982)), float2(0.0671105608, 0.00583714992))))) - 0.5);
return max(float3(0.0, 0.0, 0.0), (sc00 + (((sc02 * floor(_uuPresa.z)) * 0.00109999999) * (1.20000005 - sc01))));
}
float3 f_toneMapping(in float3 sc04)
{
return f_CustomToneMapping(sc04);
}
float4 f_sRGBTransferOETF_float4(in float4 sc0b)
{
return vec4_ctor(lerp(((pow(sc0b.xyz, float3(0.416660011, 0.416660011, 0.416660011)) * 1.05499995) - float3(0.0549999997, 0.0549999997, 0.0549999997)), (sc0b.xyz * 12.9200001), vec3_ctor((sc0b.xyz <= float3(0.00313080009, 0.00313080009, 0.00313080009)))), sc0b.w);
}
float4 f_linearToOutputTexel_float4(in float4 sc0d)
{
return f_sRGBTransferOETF_float4(vec4_ctor(mul(transpose(float3x3(1.0, 0.0, -0.0, -0.0, 1.0, -0.0, -0.0, 0.0, 1.0)), sc0d.xyz), sc0d.w));
}
float f_pow2(const float sc18)
{
return (sc18 * sc18);
}
float f_pow4(const float sc1e)
{
float sc1f = (sc1e * sc1e);
return (sc1f * sc1f);
}
float3 f_transformNormalByInverseViewMatrix(in float3 sc33, in float4x4 sc34)
{
return normalize(mul(vec4_ctor(sc33, 0.0), transpose(sc34)).xyz);
}
float3 f_transformDirectionByInverseViewMatrix(in float3 sc36, in float4x4 sc37)
{
return normalize(mul(vec4_ctor(sc36, 0.0), transpose(sc37)).xyz);
}
float3 f_BRDF_Lambert(const float3 sc3f)
{
return (0.318309873 * sc3f);
}
float3 f_F_Schlick(const float3 sc41, const float sc42, const float sc43)
{
float sc44 = exp2((((-5.55472994 * sc43) - 6.98316002) * sc43));
return ((sc41 * (1.0 - sc44)) + (sc42 * sc44));
}
float f_rumore3(in float3 sf04);
;
float f_fH(in float3 sc50)
{
(sc50 = frac(((sc50 * 0.318309903) + 0.100000001)));
(sc50 *= 17.0);
return frac((((sc50.x * sc50.y) * sc50.z) * ((sc50.x + sc50.y) + sc50.z)));
}
float3 f_ferite(in float3 sc52)
{
float3 sc53 = {0.0, 0.0, 0.0};
{ for(int sc54 = {0}; (sc54 < 4); (sc54++))
{
if ((sc4d[int_ctor(clamp(float_ctor_int(sc54), 0.0, 3.0))].w > 0.0))
{
float3 sc55 = (sc52 - sc4d[int_ctor(clamp(float_ctor_int(sc54), 0.0, 3.0))].xyz);
float sc56 = sc4d[int_ctor(clamp(float_ctor_int(sc54), 0.0, 3.0))].w;
float sc57 = (sc56 * lerp(0.300000012, 1.0, sc4e[int_ctor(clamp(float_ctor_int(sc54), 0.0, 3.0))].x));
float sc58 = sc4e[int_ctor(clamp(float_ctor_int(sc54), 0.0, 3.0))].y;
float sc59 = sc4e[int_ctor(clamp(float_ctor_int(sc54), 0.0, 3.0))].z;
float sc5a = sc4e[int_ctor(clamp(float_ctor_int(sc54), 0.0, 3.0))].w;
if ((dot(sc55, sc55) > (((sc56 * 2.70000005) + sc59) * ((sc56 * 2.70000005) + sc59))))
{
continue;
}
float sc5b = (((f_rumore3(((sc52 * 31.0) + sc58)) * 0.5) + (f_rumore3(((sc52 * 74.0) + sc58)) * 0.319999993)) + (f_rumore3((sc52 * 190.0)) * 0.180000007));
float sc5c = length(sc55);
float s13da = {0};
if ((sc5a > 1.5))
{
(s13da = 0.0);
}
else
{
(s13da = (1.0 - smoothstep((sc57 * 0.800000012), (sc57 * 1.01999998), (sc5c + (((sc5b - 0.5) * sc57) * 1.25)))));
}
float sc5d = s13da;
float s13db = {0};
if ((sc5a > 1.5))
{
(s13db = 0.0);
}
else
{
(s13db = (1.0 - smoothstep((sc57 * 0.100000001), (sc57 * 0.75), (sc5c + (((sc5b - 0.5) * sc57) * 0.699999988)))));
}
float sc5e = s13db;
float sc5f = (-sc55.y);
float sc60 = ((f_rumore3(vec3_ctor((sc52.y * 26.0), sc58, 1.0)) - 0.5) * 0.0130000003);
float sc61 = f_rumore3(vec3_ctor(((sc55.x + sc60) * 64.0), ((sc55.z + sc60) * 64.0), sc58));
float sc62 = ((sc59 * smoothstep(0.5, 0.920000017, sc61)) + (sc57 * 0.600000024));
float sc63 = (((step(0.0, sc5f) * (1.0 - smoothstep((sc57 * 0.75), (sc57 * 0.949999988), length(sc55.xz)))) * smoothstep(0.560000002, 0.660000026, (sc61 - (0.0700000003 * smoothstep(0.0, sc62, sc5f))))) * (1.0 - smoothstep((sc62 * 0.860000014), sc62, sc5f)));
if ((sc59 > 0.0))
{
(sc5d = max(sc5d, sc63));
(sc5e = max(sc5e, (sc63 * 0.550000012)));
}
float3 sc64 = ((sc52 * 62.0) + sc58);
float3 sc65 = floor(sc64);
float sc66 = f_fH((sc65 + 3.70000005));
float sc67 = (sc5c / (sc56 * 2.5999999));
float sc68 = (0.119999997 + (0.300000012 * f_fH((sc65 + 9.10000038))));
float s13dc = {0};
if ((sc5a > 1.5))
{
(s13dc = 0.5);
}
else
{
(s13dc = 0.239999995);
}
float sc69 = (step(sc66, (s13dc * (1.0 - sc67))) * (1.0 - smoothstep((sc68 * 0.699999988), sc68, length(((frac(sc64) - 0.5) - (0.300000012 * (vec3_ctor(f_fH((sc65 + 1.0)), f_fH((sc65 + 2.0)), f_fH((sc65 + 5.0))) - 0.5)))))));
(sc5d = max(sc5d, sc69));
(sc5e = max(sc5e, (sc69 * 0.300000012)));
(sc53.x = max(sc53.x, sc5d));
(sc53.y = max(sc53.y, sc5e));
if ((sc5a < 0.5))
{
(sc53.z = max(sc53.z, (1.0 - smoothstep(0.00600000005, 0.00949999969, (sc5c + ((sc5b - 0.5) * 0.00700000022))))));
}
}
}
}
return sc53;
}
float3 f_insanguina(in float3 sc6b, in float3 sc6c)
{
float sc6d = dot(sc6b, float3(0.300000012, 0.5, 0.200000003));
float3 sc6e = lerp((sc6b * float3(0.620000005, 0.0500000007, 0.0450000018)), float3(0.300000012, 0.00800000038, 0.00999999978), (0.600000024 + (0.200000003 * sc6d)));
float3 sc6f = {0.0850000009, 0.00150000001, 0.00249999994};
return lerp(lerp(sc6b, lerp(sc6e, sc6f, sc6c.y), sc6c.x), float3(0.00600000005, 0.00100000005, 0.00100000005), sc6c.z);
}
float f_taglio(in float3 sc71, in float sc72)
{
if ((sc72 < 0.5))
{
return -9.0;
}
int sc73 = (int_ctor(sc72) - 1);
float3 s13dd = {0, 0, 0};
if ((sc73 == 0))
{
(s13dd = float3(0.416200012, 1.2299, -0.0192000009));
}
else
{
float3 s13de = {0, 0, 0};
if ((sc73 == 1))
{
(s13de = float3(-0.416200012, 1.2299, -0.0192000009));
}
else
{
float3 s13df = {0, 0, 0};
if ((sc73 == 2))
{
(s13df = float3(0.109499998, 0.497000009, 0.0163000003));
}
else
{
(s13df = float3(-0.109499998, 0.497000009, 0.0163000003));
}
(s13de = s13df);
}
(s13dd = s13de);
}
float3 sc74 = s13dd;
float3 s13e0 = {0, 0, 0};
if ((sc73 == 0))
{
(s13e0 = float3(0.587700009, 1.04560006, 0.0808999985));
}
else
{
float3 s13e1 = {0, 0, 0};
if ((sc73 == 1))
{
(s13e1 = float3(-0.587599993, 1.04560006, 0.0808999985));
}
else
{
float3 s13e2 = {0, 0, 0};
if ((sc73 == 2))
{
(s13e2 = float3(0.116999999, 0.101599999, -0.0144999996));
}
else
{
(s13e2 = float3(-0.116999999, 0.101599999, -0.0144999996));
}
(s13e1 = s13e2);
}
(s13e0 = s13e1);
}
float3 sc75 = s13e0;
float3 sc76 = normalize((sc75 - sc74));
float3 sc77 = (sc71 - lerp(sc74, sc75, frac(sc72)));
float sc78 = dot(sc77, sc76);
bool s13e4 = ((sc71.x * sc74.x) < 0.0);
if ((!s13e4))
{
(s13e4 = (sc78 > 0.800000012));
}
bool s13e3 = s13e4;
if ((!s13e3))
{
float s13e5 = {0};
if ((sc73 == 0))
{
(s13e5 = 0.170000002);
}
else
{
float s13e6 = {0};
if ((sc73 == 1))
{
(s13e6 = 0.170000002);
}
else
{
float s13e7 = {0};
if ((sc73 == 2))
{
(s13e7 = 0.300000012);
}
else
{
(s13e7 = 0.300000012);
}
(s13e6 = s13e7);
}
(s13e5 = s13e6);
}
(s13e3 = (length((sc77 - (sc76 * sc78))) > s13e5));
}
if (s13e3)
{
return -9.0;
}
return ((sc78 + ((f_rumore3((sc71 * 42.0)) - 0.5) * 0.0299999993)) + ((f_rumore3((sc71 * 130.0)) - 0.5) * 0.0219999999));
}
bool f_mozzo_float4(in float3 sc7a, in float4 sc7b, inout float sc7c)
{
float sc7d = max(f_taglio(sc7a, sc7b.y), f_taglio(sc7a, sc7b.z));
bool sc7e = (sc7b.w > 0.5);
float s13e8 = {0};
if ((sc7d < -8.0))
{
(s13e8 = 0.0);
}
else
{
(s13e8 = (1.0 - smoothstep(0.0, 0.150000006, (abs(sc7d) + ((f_rumore3((sc7a * 26.0)) - 0.5) * 0.0900000036)))));
}
(sc7c = s13e8);
bool s13e9 = {0};
if (sc7e)
{
(s13e9 = (sc7d < 0.0));
}
else
{
(s13e9 = (sc7d > 0.0));
}
return s13e9;
}
float f_cresta(in float sc80)
{
float sc81 = (0.5 - (0.5 * cos((6.28318024 * (sc80 + (0.0549999997 * sin((6.28318024 * sc80))))))));
return (((sc81 * sc81) * (1.45000005 - (0.449999988 * sc81))) - 0.360000014);
}
float f_storto(in float3 sc83)
{
return ((0.5 * sin((((sc83.x * 31.0) + (sc83.y * 19.0)) + 1.0))) + (0.5 * sin((((sc83.y * 43.0) - (sc83.z * 37.0)) + (sc83.x * 11.0)))));
}
float f_pSnodo(in float3 sc85, in float3 sc86, in float3 sc87, in float3 sc88, in float sc89, in float sc8a, in float sc8b)
{
float3 sc8c = (sc85 - sc86);
float sc8d = dot(sc8c, sc87);
bool s13ea = (sc89 < 0.0599999987);
if ((!s13ea))
{
(s13ea = (abs(sc8d) > (sc8a * 3.20000005)));
}
if (s13ea)
{
return 0.0;
}
float sc8e = dot(normalize(((sc8c - (sc87 * sc8d)) + 9.99999975e-06)), sc88);
float sc8f = smoothstep(0.100000001, 1.5, sc89);
float sc90 = ((1.0 - sc8e) * sc8a);
float sc91 = (length(vec2_ctor(sc8d, sc90)) / sc8a);
float sc92 = f_storto(sc85);
if ((sc8a > 0.0700000003))
{
float sc93 = (sc8c.x / sc8a);
float sc94 = (sc8d / (sc8a * sc8b));
float sc95 = (1.0 - smoothstep(0.0, 0.720000029, abs((((sc94 + 0.670000017) + (0.289999992 * sc93)) + (0.129999995 * sc92)))));
float sc96 = (1.0 - smoothstep(0.0, 0.779999971, abs((((sc94 - 0.5) - (0.180000007 * sc93)) + (0.119999997 * sc92)))));
float sc97 = (1.0 - smoothstep(0.0, 0.920000017, abs(((sc94 + (0.189999998 * sc93)) - (0.129999995 * sc92)))));
float sc98 = ((((0.0460000001 * sc95) * (1.0 - smoothstep(-0.360000014, 0.74000001, sc93))) + ((0.0659999996 * sc96) * smoothstep(-0.670000017, 0.430000007, sc93))) + (0.0460000001 * sc97));
float sc99 = smoothstep(0.319999993, 0.899999976, ((-sc93) * sign(sc86.x)));
float sc9a = (sc99 * smoothstep(-0.400000006, -0.200000003, (sc8c.z / sc8a)));
return (((sc8f * sc8a) * smoothstep((0.0799999982 - (0.400000006 * sc9a)), 0.850000024, sc8e)) * sc98);
}
float sc9b = (atan_emu(sc8d, (sc90 + (sc8a * 0.620000005))) / 3.14159012);
float sc9c = f_cresta((((((sc9b * 5.4000001) / sc8b) + 0.300000012) + (0.340000004 * sc92)) + (0.119999997 * sc91)));
float sc9d = ((smoothstep(-0.949999988, 0.449999988, sc8e) * exp((((-sc91) * sc91) * 0.300000012))) * (0.720000029 + (0.550000012 * sc92)));
return (((sc8f * smoothstep(3.20000005, 2.29999995, (abs(sc8d) / sc8a))) * sc8a) * (((0.300000012 * sc9d) * sc9c) + ((0.0350000001 * smoothstep(0.200000003, 1.0, sc8e)) * exp((((-sc91) * sc91) * 1.39999998)))));
}
float f_pSpalla_float4(in float3 sc9f, in float4 sca0, in float sca1)
{
float sca2 = smoothstep(-0.449999988, 0.75, sca0.w);
if ((sca2 < 0.0199999996))
{
return 0.0;
}
float s13eb = {0};
if ((sc9f.x < 0.0))
{
(s13eb = -1.0);
}
else
{
(s13eb = 1.0);
}
float sca3 = s13eb;
float3 sca4 = (sc9f - sca0.xyz);
(sca4.x *= sca3);
float sca5 = f_storto(sc9f);
float sca6 = exp(((-dot((sca4 - float3(-0.0450000018, 0.0599999987, 0.0)), (sca4 - float3(-0.0450000018, 0.0599999987, 0.0)))) / 0.00600000005));
float sca7 = ((0.0149999997 * sca6) * f_cresta((((sca4.x + (0.219999999 * abs(sca4.z))) + (0.0120000001 * sca5)) / (0.0460000001 * sca1))));
float2 sca8 = vec2_ctor(((-sca4.x) - 0.0149999997), ((-sca4.y) - 0.0350000001));
float sca9 = length(sca8);
float scaa = atan_emu(sca8.y, sca8.x);
float scab = (0.100000001 + (0.0700000003 * sca5));
(sca7 += (((((0.0120000001 * smoothstep(0.0350000001, 0.100000001, sca9)) * exp((((-sca9) * sca9) / ((scab * scab) + 0.0120000001)))) * smoothstep(-0.899999976, -0.100000001, scaa)) * smoothstep(1.89999998, 1.20000005, scaa)) * f_cresta((((((scaa * 1.54999995) / sca1) + (sca9 * 2.20000005)) + (0.449999988 * sca5)) + 0.200000003))));
return (sca2 * sca7);
}
float f_pVita_float4(in float3 scad, in float4 scae, in float scaf)
{
float scb0 = atan_emu(scad.x, (scad.z + 0.00999999978));
float scb1 = (scad.y - scae.w);
float scb2 = f_storto((scad * float3(0.600000024, 0.800000012, 0.600000024)));
float scb3 = exp((((-scb1) * scb1) / 0.0170000009));
if ((scb3 < 0.0299999993))
{
return 0.0;
}
float scb4 = (scae.x * cos(scb0));
float scb5 = ((-scae.y) * sin(scb0));
float scb6 = smoothstep(0.100000001, 0.850000024, (scb4 + scb5));
float scb7 = ((scb1 + (0.0219999999 * cos((scb0 * 2.0)))) + (0.0120000001 * scb2));
return (scb3 * (((0.023 * scb6) * f_cresta(((scb7 / (0.0469999984 * scaf)) + 0.400000006))) + ((0.00749999983 * smoothstep(0.119999997, 0.699999988, abs(scae.z))) * f_cresta((((scb1 + ((sign(scae.z) * scb0) * 0.100000001)) / (0.0520000011 * scaf)) + (0.300000012 * scb2))))));
}
float f_pAnca_float4(in float3 scb9, in float4 scba, in float scbb)
{
float scbc = smoothstep(0.25, 1.5, scba.w);
float2 scbd = vec2_ctor((abs(scb9.x) - abs(scba.x)), (scb9.y - scba.y));
float scbe = ((scbd.y + 0.0920000002) - (0.479999989 * scbd.x));
float scbf = ((0.00899999961 * (1.0 - smoothstep(0.0, (0.0540000014 * scbb), abs(scbe)))) - (0.00300000003 * (1.0 - smoothstep(0.0, (0.0329999998 * scbb), abs((scbe + 0.0540000014))))));
return (((scbc * scbf) * smoothstep(-0.0299999993, 0.0500000007, scb9.z)) * (1.0 - smoothstep(0.0399999991, 0.119999997, abs(scbd.x))));
}
float f_formaGamba(in float scc1, in float scc2, in float scc3)
{
float scc4 = ((scc1 - 0.174999997) / 0.104999997);
float scc5 = ((scc1 + 0.125) / 0.061999999);
float scc6 = ((scc1 + 0.0520000011) / 0.0340000018);
float scc7 = ((scc1 - 0.0780000016) / 0.0320000015);
float scc8 = (scc1 / 0.0359999985);
return (((((((0.00800000038 * scc2) * scc2) * exp(((-scc4) * scc4))) + (((0.00999999978 * scc3) * scc3) * exp(((-scc5) * scc5)))) - ((0.00600000005 * (0.349999994 + (0.649999976 * scc3))) * exp(((-scc6) * scc6)))) - ((0.00449999981 * scc2) * exp(((-scc7) * scc7)))) + ((((0.00749999983 * scc2) * scc2) * scc2) * exp(((-scc8) * scc8))));
}
float f_pGamba_float4(in float3 scd0, in float4 scd1, in float scd2)
{
bool s13ec = (scd0.y > 0.819999993);
if ((!s13ec))
{
(s13ec = (scd0.y < 0.129999995));
}
if (s13ec)
{
return 0.0;
}
float s13ed = {0};
if ((scd0.x < 0.0))
{
(s13ed = -1.0);
}
else
{
(s13ed = 1.0);
}
float scd3 = s13ed;
float scd4 = (scd0.y - scd1.y);
float scd5 = smoothstep(0.150000006, 1.35000002, scd1.w);
float scd6 = f_storto((scd0 * float3(1.0, 0.699999988, 1.0)));
float scd7 = {0.0};
float2 scd8 = vec2_ctor((abs(scd0.x) - 0.108999997), (scd0.z - 0.00400000019));
float scd9 = length(scd8);
float2 scda = (scd8 / max(scd9, 0.00999999978));
float scdb = max(scda.y, 0.0);
float scdc = max((-scda.y), 0.0);
if ((scd9 < 0.0199999996))
{
return 0.0;
}
(scd7 += f_formaGamba(scd4, scdb, scdc));
float scdd = (smoothstep(0.150000006, 0.189999998, scd0.y) * smoothstep(0.435000002, 0.284999996, scd0.y));
if ((scdd > 0.00999999978))
{
float scde = (((scd0.y + ((0.0130000003 * sin(((scda.x * 1.70000005) + (scd3 * 1.29999995)))) * scda.y)) + (0.0109999999 * scd6)) / (0.0540000014 * scd2));
float scdf = (0.579999983 + (0.419999987 * sin((((scda.x * 2.29999995) + ((scda.y * 1.60000002) * scd3)) + (scd0.y * 41.0)))));
(scd7 += ((((0.0149999997 * scdd) * scdf) * (0.800000012 + ((0.449999988 * scd5) * scdb))) * f_cresta(scde)));
}
bool s13ee = (scd5 > 0.00999999978);
if (s13ee)
{
(s13ee = (abs(scd4) < 0.150000006));
}
if (s13ee)
{
float sce0 = (smoothstep(0.100000001, 0.850000024, scdc) * smoothstep(0.144999996, 0.0549999997, abs(scd4)));
(scd7 += (((scd5 * 0.0109999999) * sce0) * f_cresta(((((scd4 + ((0.0199999996 * scda.x) * scd3)) + (0.00800000038 * scd6)) / (0.0500000007 * scd2)) + 0.5))));
float sce1 = ((abs(scda.x) * smoothstep(0.0199999996, 0.400000006, scda.y)) * smoothstep(0.899999976, 0.550000012, scda.y));
(scd7 += ((((scd5 * 0.00350000011) * sce1) * smoothstep(0.129999995, 0.0399999991, abs(scd4))) * f_cresta(((((abs(scd4) - (0.0340000018 * scda.y)) + (0.00600000005 * scd6)) / (0.0439999998 * scd2)) + 0.300000012))));
}
return scd7;
}
float f_passoTuta(in bool scf9, in bool scfa)
{
float s13ef = {0};
if ((scf9 && scfa))
{
(s13ef = 3.58585858);
}
else
{
(s13ef = 3.5999999);
}
return s13ef;
}
float3 f_puntoTuta(in float scfc, in float scfd, in float scfe, in float scff, in float sd00)
{
float sd01 = abs((frac((scfd / scfe)) - 0.5));
float sd02 = (1.0 - smoothstep(0.159999996, 0.469999999, (sd00 / scfe)));
float sd03 = lerp(0.74000001, (1.0 - smoothstep(0.310000002, 0.430000007, sd01)), sd02);
float sd04 = (0.300000012 + (0.5 * scff));
float sd05 = ((1.0 - smoothstep(max(0.0, (0.600000024 - sd04)), sd04, scfc)) * min(1.0, (0.600000024 / sd04)));
float sd06 = ((sd05 * sd03) * (1.0 - smoothstep(1.60000002, 3.79999995, scff)));
float sd07 = (sd06 * (1.0 - ((0.550000012 * smoothstep(0.0399999991, 0.389999986, sd01)) * sd02)));
float sd08 = ((sd05 * smoothstep(0.360000014, 0.479999989, sd01)) * (1.0 - smoothstep(0.180000007, 0.649999976, max(scff, sd00))));
return vec3_ctor(sd06, sd07, sd08);
}
float f_intreccioTuta(in float sd0a, in float sd0b)
{
return (sin((sd0a * 6.28318548)) * (1.0 - smoothstep(0.140000001, 0.460000008, sd0b)));
}
float3 f_tessutoCucito(in float2 sd0d, in float3 sd0e, in float3 sd0f, in float3 sd10, inout float sd11, inout float sd12)
{
float sd13 = (sd0d.x * 8.0);
float sd14 = floor(sd13);
float sd15 = clamp(((frac(sd13) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float sd16 = (sd0d.y * 2000.0);
bool sd17 = (sd14 == 4.0);
bool sd18 = (sd14 == 5.0);
bool sd19 = (sd14 == 6.0);
bool sd1a = (sd16 > 180.0);
bool s13f0 = sd19;
if ((!s13f0))
{
bool s13f1 = sd17;
if (s13f1)
{
(s13f1 = (!sd1a));
}
(s13f0 = s13f1);
}
bool sd1b = s13f0;
float s13f2 = {0};
if (sd1a)
{
(s13f2 = 200.0);
}
else
{
(s13f2 = 0.0);
}
(sd16 -= s13f2);
float s13f3 = {0};
if (sd19)
{
(s13f3 = 120.0);
}
else
{
float s13f4 = {0};
if (sd18)
{
(s13f4 = 154.0);
}
else
{
float s13f5 = {0};
if (sd17)
{
float s13f6 = {0};
if (sd1a)
{
(s13f6 = 87.0);
}
else
{
(s13f6 = 40.0);
}
(s13f5 = s13f6);
}
else
{
float s13f7 = {0};
if (sd1a)
{
(s13f7 = 44.0);
}
else
{
(s13f7 = 130.0);
}
(s13f5 = s13f7);
}
(s13f4 = s13f5);
}
(s13f3 = s13f4);
}
float sd1c = s13f3;
float s13f8 = {0};
if (sd19)
{
(s13f8 = 540.0);
}
else
{
float s13f9 = {0};
if (sd18)
{
(s13f9 = 180.0);
}
else
{
float s13fa = {0};
if (sd17)
{
float s13fb = {0};
if (sd1a)
{
(s13fb = 28.0);
}
else
{
(s13fb = 355.0);
}
(s13fa = s13fb);
}
else
{
float s13fc = {0};
if ((sd14 == 3.0))
{
(s13fc = 19.0);
}
else
{
(s13fc = 116.0);
}
(s13fa = s13fc);
}
(s13f9 = s13fa);
}
(s13f8 = s13f9);
}
float sd1d = s13f8;
float sd1e = (sd15 * sd1d);
float s13fd = {0};
if (sd1b)
{
(s13fd = 999.0);
}
else
{
(s13fd = min(sd1e, (sd1d - sd1e)));
}
float sd1f = s13fd;
float sd20 = min(sd16, (sd1c - sd16));
float sd21 = min(sd1f, sd20);
float2 sd22 = max(float2(0.0799999982, 0.0799999982), (fwidth(vec2_ctor(sd1e, sd16)) * exp2(_uuScarto)));
bool sd23 = (sd1f < sd20);
float3 s13fe = {0, 0, 0};
if (sd17)
{
(s13fe = sd0f);
}
else
{
(s13fe = sd0e);
}
float3 sd24 = s13fe;
if (sd19)
{
(sd24 = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), sd0e, 0.119999997));
}
if (sd18)
{
(sd24 = ((sd0e * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s13ff = {0};
if ((sd14 == 3.0))
{
(s13ff = 2.5999999);
}
else
{
(s13ff = 4.0);
}
float sd25 = abs((sd21 - s13ff));
if (sd18)
{
(sd25 = min(sd25, abs((sd21 - 8.0))));
float sd26 = min(abs((sd16 - 46.0)), abs((sd16 - 108.0)));
bool s1400 = (sd26 < sd25);
if (s1400)
{
(s1400 = (sd1f > 8.0));
}
if (s1400)
{
(sd25 = sd26);
(sd23 = false);
}
}
float s1401 = {0};
if (sd23)
{
(s1401 = sd22.x);
}
else
{
(s1401 = sd22.y);
}
float sd27 = s1401;
float s1402 = {0};
if (sd23)
{
(s1402 = sd22.y);
}
else
{
(s1402 = sd22.x);
}
float sd28 = s1402;
float s1403 = {0};
if (sd23)
{
(s1403 = sd16);
}
else
{
(s1403 = sd1e);
}
float sd29 = s1403;
float3 sd2a = f_puntoTuta(sd25, sd29, f_passoTuta(sd17, sd1b), sd27, sd28);
float sd2b = ((1.0 - smoothstep(0.449999988, (1.35000002 + (sd27 * 0.5)), sd25)) * (1.0 - smoothstep(1.45000005, 4.0, sd27)));
float sd2c = (1.0 - smoothstep(0.0, 2.79999995, sd21));
(sd24 *= (((1.0 - (0.209999993 * sd2b)) - (0.170000002 * sd2c)) - (0.230000004 * sd2a.z)));
float sd2d = (1.0 - smoothstep(0.200000003, 1.60000002, abs((sd21 - 1.60000002))));
float s1404 = {0};
if (sd17)
{
(s1404 = 0.75999999);
}
else
{
(s1404 = 0.239999995);
}
(sd24 = lerp(sd24, lerp(sd24, sd10, 0.189999998), (sd2d * s1404)));
float3 sd2e = min(float3(0.779999971, 0.779999971, 0.779999971), ((sd24 * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(sd24 = lerp(sd24, sd2e, sd2a.x));
(sd11 += ((((0.000260000001 * sd2d) - (0.000180000003 * sd2b)) + (0.00033000001 * sd2a.y)) - (0.000119999997 * sd2a.z)));
float s1405 = {0};
if (sd17)
{
(s1405 = 0.270000011);
}
else
{
(s1405 = 0.449999988);
}
float s1406 = {0};
if (sd17)
{
(s1406 = 0.0);
}
else
{
float s1407 = {0};
if (sd19)
{
(s1407 = 0.25);
}
else
{
(s1407 = 0.140000001);
}
(s1406 = s1407);
}
float sd2f = ((sd16 * s1405) + (sd1e * s1406));
float sd30 = f_intreccioTuta(sd2f, (fwidth(sd2f) * exp2(_uuScarto)));
float sd31 = (f_intreccioTuta(sd1e, sd22.x) * (1.0 - sd2a.x));
float s1408 = {0};
if ((sd19 || sd17))
{
(s1408 = 0.129999995);
}
else
{
(s1408 = 0.0549999997);
}
(sd24 *= ((1.0 + (sd30 * s1408)) + (0.0480000004 * sd31)));
float s1409 = {0};
if (sd17)
{
(s1409 = 0.00026999999);
}
else
{
(s1409 = 9.00000014e-05);
}
(sd11 += ((sd30 * s1409) + (3.50000009e-05 * sd31)));
float s140a = {0};
if (sd17)
{
(s140a = 0.910000026);
}
else
{
float s140b = {0};
if (sd19)
{
(s140b = 0.670000017);
}
else
{
float s140c = {0};
if (sd18)
{
(s140c = 0.850000024);
}
else
{
(s140c = 0.810000002);
}
(s140b = s140c);
}
(s140a = s140b);
}
(sd12 = (((s140a - (0.0850000009 * sd2a.y)) + (0.0350000001 * sd30)) + (0.0179999992 * sd31)));
return sd24;
}
float3 f_davantiPista_int(in float sd33, in int sd34, in float3 sd35, in float3 sd36, in float3 sd37)
{
if ((sd34 < 0))
{
return lerp(sd35, sd36, step(1.31799996, sd33));
}
if ((sd34 > 6))
{
(sd34 -= 7);
}
if ((sd34 == 1))
{
float3 s140d = {0, 0, 0};
if ((sd33 > 1.38300002))
{
(s140d = sd36);
}
else
{
float3 s140e = {0, 0, 0};
if ((sd33 > 1.35300004))
{
(s140e = sd37);
}
else
{
(s140e = sd35);
}
(s140d = s140e);
}
return s140d;
}
if ((sd34 == 2))
{
float3 s140f = {0, 0, 0};
if ((sd33 > 1.30400002))
{
(s140f = sd37);
}
else
{
float3 s1410 = {0, 0, 0};
if ((sd33 > 1.17799997))
{
(s1410 = sd36);
}
else
{
(s1410 = sd35);
}
(s140f = s1410);
}
return s140f;
}
if ((sd34 == 3))
{
float3 s1411 = {0, 0, 0};
if ((sd33 > 1.38300002))
{
(s1411 = sd36);
}
else
{
(s1411 = sd35);
}
return s1411;
}
if ((sd34 == 4))
{
float3 s1412 = {0, 0, 0};
if ((sd33 > 1.30400002))
{
(s1412 = sd35);
}
else
{
(s1412 = sd36);
}
return s1412;
}
if ((sd34 == 5))
{
float3 s1413 = {0, 0, 0};
if ((sd33 > 1.30400002))
{
(s1413 = sd35);
}
else
{
float3 s1414 = {0, 0, 0};
if ((sd33 > 1.17799997))
{
(s1414 = sd37);
}
else
{
(s1414 = sd36);
}
(s1413 = s1414);
}
return s1413;
}
if ((sd34 == 6))
{
float3 s1415 = {0, 0, 0};
bool s1416 = (sd33 > 1.35300004);
if (s1416)
{
(s1416 = (sd33 < 1.38300002));
}
if (s1416)
{
(s1415 = sd37);
}
else
{
(s1415 = sd35);
}
return s1415;
}
return sd35;
}
float3 f_rifinituraTuta(in float sd39, in float sd3a, in float3 sd3b, in float3 sd3c, in float3 sd3d, in float3 sd3e, in float sd3f, inout float sd40, inout float sd41, inout float sd42, inout float sd43)
{
float sd44 = floor((sd3a / 100.0));
float sd45 = (sd3a - (floor((sd3a / 200.0)) * 200.0));
float3 sd46 = {0, 0, 0};
(sd42 = 0.0);
(sd43 = 1.0);
(sd41 = 0.819999993);
bool s1417 = (sd44 > 11.5);
if (s1417)
{
(s1417 = (sd44 < 13.5));
}
if (s1417)
{
float sd47 = (sd45 / 10.0);
(sd46 = lerp(float3(0.300000012, 0.310000002, 0.330000013), float3(0.159999996, 0.165000007, 0.180000007), smoothstep(0.449999988, 0.800000012, sd47)));
(sd42 = 0.850000024);
(sd43 = 0.0);
(sd41 = lerp(0.300000012, 0.460000008, smoothstep(0.5, 0.899999976, sd47)));
return sd46;
}
bool s1418 = (sd44 > 13.5);
if (s1418)
{
(s1418 = (sd44 < 15.5));
}
if (s1418)
{
(sd46 = float3(0.0219999999, 0.0240000002, 0.0280000009));
(sd41 = 0.439999998);
(sd43 = 0.0);
return sd46;
}
bool s1419 = (sd44 > 9.5);
if (s1419)
{
(s1419 = (sd44 < 11.5));
}
if (s1419)
{
float sd48 = frac(((sd45 / 1.70000005) + (sd39 * 2.0)));
float sd49 = (smoothstep(0.0500000007, 0.5, sd48) * smoothstep(1.0, 0.550000012, sd48));
(sd46 = (lerp(float3(0.0179999992, 0.0199999996, 0.0250000004), (lerp(sd3d, float3(0.5, 0.5, 0.5), 0.300000012) * 0.800000012), step(0.720000029, frac(((sd45 / 5.0999999) - sd39)))) * (0.600000024 + (0.600000024 * sd49))));
(sd41 = 0.779999971);
return sd46;
}
bool s141a = (sd44 > 15.5);
if (s141a)
{
(s141a = (sd44 < 17.5));
}
if (s141a)
{
(sd46 = float3(0.800000012, 0.819999993, 0.839999974));
(sd46 = lerp(sd46, float3(0.0299999993, 0.170000002, 0.419999987), step(48.0, sd45)));
(sd46 = lerp(sd46, float3(0.800000012, 0.200000003, 0.0500000007), (step(44.0, sd45) * step(sd45, 48.0))));
float sd4a = ((((step(12.0, sd45) * step(sd45, 26.0)) * step(0.119999997, sd39)) * step(sd39, 0.879999995)) * step(0.449999988, frac(((sd39 * 23.0) + (0.600000024 * sin((sd39 * 61.0)))))));
(sd46 = lerp(sd46, float3(0.0299999993, 0.0299999993, 0.0299999993), sd4a));
(sd46 = lerp(sd46, float3(0.25, 0.25, 0.25), ((((step(0.119999997, sd39) * step(sd39, (0.300000012 + (0.25 * step(0.5, frac((sd45 * 0.0829999968))))))) * step(31.0, sd45)) * step(sd45, 41.0)) * step(0.550000012, frac((sd45 / 5.0))))));
(sd41 = 0.219999999);
(sd43 = 0.0);
return sd46;
}
bool s141b = (sd44 > 7.5);
if (s141b)
{
(s141b = (sd44 < 8.5));
}
if (s141b)
{
float sd4b = (abs((sd39 - 0.5)) * 2.0);
(sd46 = lerp(lerp(sd3d, float3(0.600000024, 0.620000005, 0.639999986), 0.720000029), (sd3b * 0.550000012), smoothstep(0.620000005, 0.800000012, sd4b)));
(sd41 = 0.400000006);
(sd43 = 0.300000012);
(sd40 += (0.000119999997 * (1.0 - (sd4b * sd4b))));
return sd46;
}
if ((sd44 > 18.5))
{
float sd4c = (min(sd39, (1.0 - sd39)) * 20.0);
float sd4d = max(0.0799999982, (fwidth(sd45) * exp2(_uuScarto)));
(sd46 = lerp(float3(0.0299999993, 0.0329999998, 0.0399999991), sd3b, 0.100000001));
float sd4e = f_intreccioTuta((sd45 / 1.60000002), (sd4d / 1.60000002));
(sd46 *= (1.0 + (0.280000001 * sd4e)));
float3 sd4f = f_puntoTuta(abs((sd4c - 2.4000001)), sd45, 3.4000001, max(0.0799999982, ((fwidth(sd39) * exp2(_uuScarto)) * 20.0)), sd4d);
(sd46 = lerp(sd46, float3(0.159999996, 0.170000002, 0.189999998), (sd4f.x * 0.800000012)));
(sd40 += ((7.9999998e-05 * sd4e) + (0.000300000014 * sd4f.y)));
(sd41 = 0.879999995);
return sd46;
}
bool sd50 = (sd44 < 3.5);
bool s141c = (sd44 > 3.5);
if (s141c)
{
(s141c = (sd44 < 5.5));
}
bool sd51 = s141c;
bool s141d = (sd44 > 5.5);
if (s141d)
{
(s141d = (sd44 < 7.5));
}
bool sd52 = s141d;
bool s141e = (sd44 > 8.5);
if (s141e)
{
(s141e = (sd44 < 9.5));
}
bool sd53 = s141e;
bool sd54 = (sd44 > 17.5);
if ((sd53 || sd54))
{
(sd45 = mod_emu(sd3a, 100.0));
}
float s141f = {0};
if (sd50)
{
(s141f = 138.0);
}
else
{
float s1420 = {0};
if (sd51)
{
(s1420 = 147.0);
}
else
{
float s1421 = {0};
if (sd52)
{
(s1421 = 46.0);
}
else
{
float s1422 = {0};
if (sd53)
{
(s1422 = 68.0);
}
else
{
(s1422 = 560.0);
}
(s1421 = s1422);
}
(s1420 = s1421);
}
(s141f = s1420);
}
float sd55 = s141f;
float s1423 = {0};
if (sd50)
{
(s1423 = 150.0);
}
else
{
float s1424 = {0};
if (sd51)
{
(s1424 = 45.0);
}
else
{
float s1425 = {0};
if (sd52)
{
(s1425 = 655.0);
}
else
{
float s1426 = {0};
if (sd53)
{
(s1426 = 70.0);
}
else
{
(s1426 = 38.0);
}
(s1425 = s1426);
}
(s1424 = s1425);
}
(s1423 = s1424);
}
float sd56 = s1423;
if (sd52)
{
(sd45 *= 3.44700003);
}
float2 sd57 = vec2_ctor((sd39 * sd55), sd45);
float2 sd58 = max(float2(0.0799999982, 0.0799999982), (fwidth(sd57) * exp2(_uuScarto)));
float s1427 = {0};
if (sd54)
{
(s1427 = 999.0);
}
else
{
(s1427 = min(sd57.x, (sd55 - sd57.x)));
}
float sd59 = s1427;
float sd5a = min(sd45, (sd56 - sd45));
float sd5b = min(sd59, sd5a);
bool sd5c = (sd59 < sd5a);
float3 s1428 = {0, 0, 0};
if (sd54)
{
float3 s1429 = {0, 0, 0};
if ((sd3f > 0.5))
{
(s1429 = sd3b);
}
else
{
(s1429 = sd3e);
}
float s142a = {0};
if ((sd3f > 0.5))
{
(s142a = 0.300000012);
}
else
{
(s142a = 0.519999981);
}
(s1428 = lerp(s1429, float3(0.0199999996, 0.0219999999, 0.0270000007), s142a));
}
else
{
float3 s142b = {0, 0, 0};
if (sd53)
{
(s142b = (lerp(sd3e, sd3c, 0.5) * 0.819999993));
}
else
{
float3 s142c = {0, 0, 0};
if ((sd3f > 0.5))
{
(s142c = sd3b);
}
else
{
float s142d = {0};
if (sd50)
{
(s142d = 0.920000017);
}
else
{
(s142d = 1.0);
}
(s142c = (sd3e * s142d));
}
(s142b = s142c);
}
(s1428 = s142b);
}
(sd46 = s1428);
if (sd54)
{
float sd5d = f_intreccioTuta((sd57.x / 3.0999999), (sd58.x / 3.0999999));
(sd46 *= (1.0 + ((0.159999996 * sd5d) * (1.0 - (sd3f * 0.600000024)))));
(sd40 += ((0.000300000014 * sd5d) * (1.0 - (sd3f * 0.600000024))));
}
else
{
if (sd53)
{
float2 sd5e = vec2_ctor(min((sd57.x - 10.0), ((sd55 - 10.0) - sd57.x)), min((sd45 - 9.0), (52.0 - sd45)));
float sd5f = smoothstep(-0.400000006, 0.600000024, min(sd5e.x, sd5e.y));
float3 sd60 = lerp(float3(0.600000024, 0.639999986, 0.680000007), float3(0.0299999993, 0.170000002, 0.419999987), step(38.0, sd45));
(sd60 = lerp(sd60, float3(0.0500000007, 0.0500000007, 0.0500000007), ((step(0.5, frac((sd57.x / 4.30000019))) * step(sd45, 22.0)) * step(14.0, sd45))));
(sd46 = lerp(sd46, sd60, sd5f));
(sd41 = lerp(sd41, 0.159999996, sd5f));
(sd43 = (1.0 - sd5f));
(sd40 -= (0.000500000024 * sd5f));
if ((sd5f > 0.5))
{
return sd46;
}
}
}
float sd61 = abs((sd5b - 2.5999999));
float sd62 = abs((sd5b - 7.5999999));
float sd63 = min(sd61, sd62);
float s142e = {0};
if (sd5c)
{
(s142e = sd45);
}
else
{
(s142e = sd57.x);
}
float s142f = {0};
if (sd5c)
{
(s142f = sd58.x);
}
else
{
(s142f = sd58.y);
}
float s1430 = {0};
if (sd5c)
{
(s1430 = sd58.y);
}
else
{
(s1430 = sd58.x);
}
float3 sd64 = f_puntoTuta(sd63, s142e, 3.5, s142f, s1430);
float s1431 = {0};
if (sd5c)
{
(s1431 = sd58.x);
}
else
{
(s1431 = sd58.y);
}
float sd65 = s1431;
float sd66 = (1.0 - smoothstep(1.39999998, 4.0, sd65));
float sd67 = ((1.0 - smoothstep(0.449999988, (1.39999998 + (sd65 * 0.5)), sd63)) * sd66);
float sd68 = (1.0 - smoothstep(0.0, 2.5999999, sd5b));
(sd46 *= (((1.0 - (0.219999999 * sd67)) - (0.200000003 * sd68)) - (0.219999999 * sd64.z)));
(sd46 = lerp(sd46, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd46 * 1.5) + float3(0.0450000018, 0.0500000007, 0.057))), sd64.x));
float sd69 = ((sd57.x + sd57.y) * 0.419999987);
float sd6a = f_intreccioTuta(sd69, (fwidth(sd69) * exp2(_uuScarto)));
(sd46 *= (1.0 + (0.0599999987 * sd6a)));
(sd40 += (((((4.99999987e-05 * sd6a) - (0.000199999995 * sd67)) + (0.000300000014 * sd64.y)) - (9.99999975e-05 * sd64.z)) + ((0.000199999995 * smoothstep(0.200000003, 1.60000002, sd5b)) * (1.0 - smoothstep(2.0, 5.0, sd5b)))));
(sd41 = ((0.810000002 + (0.0299999993 * sd6a)) - (0.0799999982 * sd64.y)));
return sd46;
}
float3 f_telaVera(in float3 sd6c)
{
(sd6c = max(sd6c, float3(0.0, 0.0, 0.0)));
float sd6d = dot(sd6c, float3(0.212599993, 0.715200007, 0.0722000003));
float sd6e = max(sd6c.x, max(sd6c.y, sd6c.z));
(sd6c = lerp(vec3_ctor(sd6d), sd6c, (0.930000007 - (0.0700000003 * smoothstep(0.25, 0.899999976, sd6e)))));
float s1432 = {0};
if ((sd6e < 0.360000014))
{
(s1432 = sd6e);
}
else
{
(s1432 = (0.360000014 + (0.400000006 * (1.0 - exp(((-(sd6e - 0.360000014)) / 0.400000006))))));
}
float sd6f = s1432;
return (((sd6c * (sd6f / max(sd6e, 9.99999975e-05))) * 0.970000029) + float3(0.0209999997, 0.0215000007, 0.023));
}
void f_luceStoffa__sReflectedLight_0(inout _sReflectedLight_0 sd71, in float3 sd72, in float3 sd73, in float sd74, in float sd75, in float sd76)
{
float sd77 = (1.0 - clamp(dot(sd72, normalize(sd73)), 0.0, 1.0));
float sd78 = ((sd77 * sd77) * (1.0 - (0.449999988 * sd77)));
float sd79 = (1.0 - smoothstep(0.620000005, 0.910000026, sd75));
float sd7a = lerp(1.0, (0.170000002 + (0.200000003 * sd79)), sd74);
(sd71._udirectSpecular *= sd7a);
(sd71._uindirectSpecular *= sd7a);
(sd71._uindirectDiffuse *= (1.0 + ((sd74 * (0.0900000036 + (0.649999976 * sd76))) * sd78)));
}
float f_caso(in float2 sf3a);
;
float f_onde(in float2 sf3d);
;
float4 f_cella_int(in int sf19);
;
float2 f_filaCalzone(in float sd82, in float sd83, in float sd84)
{
float sd85 = (1.0 - smoothstep(0.800000012, 2.20000005, sd84));
float sd86 = abs(sd82);
return vec2_ctor(((smoothstep((0.550000012 + (sd84 * 0.5)), 0.200000003, sd86) * step(0.340000004, frac((sd83 * 290.0)))) * sd85), (smoothstep((1.5 + sd84), 0.200000003, sd86) * (1.0 - smoothstep(2.0, 7.0, sd84))));
}
void f_cuciCalzone(inout float3 sd88, in float sd89, in float sd8a, in float sd8b, in float sd8c)
{
float3 sd8d = (1.0 - smoothstep(float3(0.800000012, 2.0, 2.5), float3(2.20000005, 7.0, 9.0), vec3_ctor(sd8b)));
float2 sd8e = abs((sd89 - float2(2.20000005, 6.5999999)));
float4 sd8f = vec2_ctor((0.550000012 + (sd8b * 0.5)), (1.5 + sd8b)).xxyy;
float4 sd90 = clamp(((vec4_ctor(sd8e, sd8e) - sd8f) / (0.200000003 - sd8f)), 0.0, 1.0);
(sd90 = ((sd90 * sd90) * (3.0 - (2.0 * sd90))));
(sd90.xy *= step(float2(0.340000004, 0.340000004), frac(((sd8a + float2(0.0, 0.00170000002)) * 290.0))));
float sd91 = (max(sd90.x, sd90.y) * sd8d.x);
float sd92 = (max(sd90.z, sd90.w) * sd8d.y);
float sd93 = (smoothstep((1.10000002 + sd8b), 0.100000001, abs(sd89)) * sd8d.z);
(sd88 *= ((1.0 - (0.400000006 * sd93)) - (0.129999995 * sd92)));
(sd88 = lerp(sd88, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd88 * 1.5) + 0.0350000001)), (sd91 * 0.800000012)));
(scf6 += (((((0.000419999997 * smoothstep(-0.600000024, 0.600000024, sd89)) * smoothstep(9.0, 7.0, sd89)) - (0.000260000001 * sd92)) + (0.000199999995 * sd91)) * sd8c));
}
float3 f_taglioCalzone_int(in float3 sd95, in float3 sd96, in int sd97, in float sd98, inout float sd99)
{
float3 sd9a = _uvRest;
float sd9b = sd9a.y;
float2 sd9c = vec2_ctor(((abs(sd9a.x) - 0.0879999995) - (0.0289999992 * clamp(((0.894999981 - sd9b) / 0.800000012), 0.0, 1.0))), (sd9a.z + 0.00400000019));
float sd9d = max(length(sd9c), 0.00999999978);
float sd9e = atan_emu(sd9c.x, sd9c.y);
float sd9f = abs(sd9e);
float sda0 = ((sd9e - 1.62) * sd9d);
float3 sda1 = lerp((sd95 * 0.419999987), float3(0.0140000004, 0.0170000009, 0.0240000002), 0.349999994);
float sda2 = dot(sd95, float3(0.300000012, 0.550000012, 0.150000006));
float3 s1433 = {0, 0, 0};
if ((sda2 < 0.0299999993))
{
(s1433 = ((sd95 * 1.89999998) + 0.0120000001));
}
else
{
(s1433 = (sd95 * 0.699999988));
}
float3 sda3 = s1433;
(sd99 = 1000.0);
if ((sd97 == 1))
{
float sda4 = (0.0299999993 + (0.0199999996 * smoothstep(0.300000012, 0.800000012, sd9b)));
float sda5 = (abs(sda0) - sda4);
(sd95 = lerp(sd95, sd96, smoothstep(sd98, (-sd98), sda5)));
(sd99 = sda5);
}
else
{
if ((sd97 == 2))
{
float sda6 = max((abs(((sd9b - 0.485000014) - (0.0199999996 * cos((sd9e * 2.0))))) - 0.135000005), ((sd9f - 1.01999998) * sd9d));
(sd95 = lerp(sd95, sda1, (smoothstep(sd98, (-sd98), sda6) * 0.850000024)));
(sd99 = sda6);
}
else
{
if ((sd97 == 3))
{
float sda7 = (abs(((sd9e - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd9b))) * sd9d)) - 0.00419999985);
(sd95 = lerp(sd95, sd96, (smoothstep(sd98, (-sd98), sda7) * step(sd9b, 0.800000012))));
float sda8 = ((sd9e - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd9b))) * sd9d);
(sd95 = lerp(sd95, sda1, ((smoothstep((-sd98), sd98, (sda8 - 0.00419999985)) * smoothstep(sd98, (-sd98), sda0)) * 0.800000012)));
}
else
{
if ((sd97 == 4))
{
float sda9 = (((sd9b - 0.439999998) - (0.0299999993 * sin(sd9e))) - (0.0140000004 * cos(sd9e)));
(sd95 = lerp(sd95, sda1, (smoothstep(sd98, (-sd98), sda9) * 0.899999976)));
(sd95 = lerp(sd95, sd96, smoothstep(sd98, (-sd98), (abs((sda9 - 0.00899999961)) - 0.00449999981))));
(sd99 = sda9);
}
else
{
if ((sd97 == 5))
{
float sdaa = (abs((abs((sda0 - 0.00600000005)) - 0.0130000003)) - 0.00620000018);
(sd95 = lerp(sd95, sd96, (smoothstep(sd98, (-sd98), sdaa) * smoothstep(0.189999998, 0.200000003, sd9b))));
(sd99 = sdaa);
}
else
{
if ((sd97 == 6))
{
float2 sdab = (vec2_ctor(((sd9e * sd9d) + (sd9a.x * 0.300000012)), sd9b) * 13.0);
(sdab += (0.5 * vec2_ctor(f_onde((sdab * 0.5)), f_onde(((sdab * 0.5) + 7.0)))));
float2 sdac = floor(sdab);
float2 sdad = frac(sdab);
float s1434 = {0};
if ((f_caso(sdac) > 0.5))
{
(s1434 = 1.0);
}
else
{
(s1434 = -1.0);
}
float s1435 = {0};
if ((f_caso(sdac) > 0.5))
{
(s1435 = 0.0);
}
else
{
(s1435 = 1.0);
}
float sdae = step(((sdad.x * s1434) + s1435), sdad.y);
float sdaf = f_caso((sdac + (sdae * 17.0)));
(sd95 = lerp(sd95, sda3, ((step(0.449999988, sdaf) * 0.75) + (step(0.819999993, sdaf) * 0.25))));
}
}
}
}
}
}
return sd95;
}
void f_calzoniNeve_int(inout float3 sdb1, in float3 sdb2, in float3 sdb3, in int sdb4, in float sdb5, in float sdb6, in float sdb7)
{
float3 sdb8 = _uvRest;
float sdb9 = abs(sdb8.x);
float sdba = sdb8.y;
float sdbb = clamp(((0.894999981 - sdba) / 0.800000012), 0.0, 1.0);
float2 sdbc = vec2_ctor(((sdb9 - 0.0879999995) - (0.0289999992 * sdbb)), (sdb8.z + 0.00400000019));
float sdbd = max(length(sdbc), 0.00999999978);
float sdbe = atan_emu(sdbc.x, sdbc.y);
float sdbf = abs(sdbe);
float sdc0 = max(0.00039999999, (sdb5 * 0.000600000028));
float sdc1 = smoothstep(0.800000012, 0.74000001, sdba);
float sdc2 = ((sdbe - 1.62) * sdbd);
float sdc3 = ((sdbe + 1.62) * sdbd);
float sdc4 = smoothstep(1.35000002, 0.899999976, sdbf);
float sdc5 = smoothstep(1.75, 2.29999995, sdbf);
float sdc6 = {0};
(sdb1 = f_taglioCalzone_int(sdb1, sdb3, sdb4, sdc0, sdc6));
if ((sdb6 < 0.00999999978))
{
return;
}
if ((sdb4 != 5))
{
f_cuciCalzone(sdb1, (sdc2 * 1000.0), sdba, sdb5, sdb6);
}
f_cuciCalzone(sdb1, ((-sdc3) * 1000.0), sdba, sdb5, (sdb6 * sdc1));
bool s1436 = (abs(sdc6) < 0.0120000001);
if (s1436)
{
(s1436 = (sdb4 != 5));
}
if (s1436)
{
float s1437 = {0};
if ((sdb4 == 1))
{
(s1437 = sdba);
}
else
{
(s1437 = (sdbe * sdbd));
}
f_cuciCalzone(sdb1, (sdc6 * 1000.0), s1437, sdb5, sdb6);
}
if ((sdbf > 1.5))
{
f_cuciCalzone(sdb1, (((0.846000016 - (0.0299999993 * smoothstep(0.100000001, 0.0, sdb9))) - sdba) * 1000.0), sdb8.x, sdb5, sdb6);
}
float sdc7 = ((((abs((sdba - 0.714999974)) * 0.550000012) + (max(0.0, (abs((sdb8.z + 0.00999999978)) - 0.0)) * 1.0)) - 0.0579999983) * 1000.0);
bool s1438 = (sdb9 < 0.061999999);
if (s1438)
{
(s1438 = (abs(sdc7) < 12.0));
}
if (s1438)
{
f_cuciCalzone(sdb1, sdc7, (sdb8.z + sdba), sdb5, sdb6);
}
{ for(int sdc8 = {0}; (sdc8 < 2); (sdc8++))
{
float s1439 = {0};
if ((sdc8 == 0))
{
(s1439 = 1.0);
}
else
{
(s1439 = -1.0);
}
float sdc9 = s1439;
float sdca = ((1.62 - sdbf) / 0.720000029);
bool s143a = (sdca < 0.0);
if ((!s143a))
{
(s143a = (sdca > 1.0));
}
if (s143a)
{
continue;
}
float sdcb = ((((sdba - 0.49000001) - (sdc9 * (0.0520000011 - (0.0260000005 * sdca)))) * 1000.0) * sdc9);
float sdcc = (1.0 - smoothstep(0.75, 1.0, sdca));
float2 sdcd = f_filaCalzone((sdcb - 2.4000001), (sdbf * sdbd), sdb5);
float sdce = ((smoothstep((1.20000005 + sdb5), 0.100000001, abs(sdcb)) * sdcc) * (1.0 - smoothstep(2.5, 9.0, sdb5)));
(sdb1 *= (1.0 - (0.360000014 * sdce)));
(sdb1 = lerp(sdb1, min(float3(0.800000012, 0.800000012, 0.800000012), ((sdb1 * 1.5) + 0.0350000001)), ((sdcd.x * sdcc) * 0.75)));
(scf6 += (((-0.00039999999 * sdce) + (((0.00109999999 * exp((((-sdcb) * sdcb) * 0.00600000005))) * sdcc) * step(0.0, (-sdcb)))) * sdb6));
}
}
int s143b = {0};
if ((sdb8.x < 0.0))
{
(s143b = 195);
}
else
{
(s143b = 194);
}
float sdcf = smoothstep(0.25, 1.10000002, f_cella_int(s143b).w);
int s143c = {0};
if ((sdb8.x < 0.0))
{
(s143c = 213);
}
else
{
(s143c = 212);
}
float sdd0 = smoothstep(0.349999994, 1.45000005, f_cella_int(s143c).w);
bool s143d = (sdb8.z < 0.0);
if (s143d)
{
(s143d = (sdba > 0.680000007));
}
if (s143d)
{
if ((sdb9 < 0.0120000001))
{
f_cuciCalzone(sdb1, (sdb8.x * 1000.0), sdba, sdb5, sdb6);
}
float sdd1 = ((sdd0 * exp((((-sdb9) * sdb9) / 0.000449999992))) * smoothstep(0.689999998, 0.74000001, sdba));
(sdb1 *= (1.0 - (0.419999987 * sdd1)));
(scf3 *= (1.0 - (0.349999994 * sdd1)));
}
{
float sdd2 = ((sdd0 * exp((((-((sdba - 0.639999986) + (0.100000001 * (sdb9 - 0.100000001)))) * ((sdba - 0.639999986) + (0.100000001 * (sdb9 - 0.100000001)))) / 0.000150000007))) * smoothstep(2.0, 2.5999999, sdbf));
(sdb1 *= (1.0 - (0.200000003 * sdd2)));
}
float sdd3 = f_onde(vec2_ctor(((sdbe * 2.0999999) + (sdb8.x * 9.0)), (sdba * 9.0)));
float sdd4 = (((sdba + (0.0199999996 * sin(((sdbe * 1.70000005) + (sdd3 * 4.0))))) + (0.0160000008 * sdd3)) * 1.0);
float sdd5 = (((pow((0.5 + (0.5 * sin(((sdd4 * 104.0) + (sdd3 * 2.5999999))))), 1.70000005) * smoothstep(0.215000004, 0.254999995, sdba)) * smoothstep(0.38499999, 0.289999992, sdba)) * smoothstep(0.25, 0.600000024, (f_onde(vec2_ctor(((sdbe * 1.29999995) + 3.0), (sdba * 26.0))) + (0.25 * sdc5))));
float sdd6 = (((pow((0.5 + (0.5 * sin((((sdba + (((0.100000001 * abs((sdbe - (3.1400001 * sign(sdbe))))) * sdbd) * sign((sdba - 0.485000014)))) * 118.0) + (sdd3 * 1.60000002))))), 1.79999995) * smoothstep(0.0850000009, 0.00999999978, abs((sdba - 0.485000014)))) * sdc5) * sdcf);
float sdd7 = ((((pow((0.5 + (0.5 * sin((((sdba - (sdb9 * 1.10000002)) * 92.0) + (sdd3 * 2.20000005))))), 1.89999998) * smoothstep(0.644999981, 0.699999988, sdba)) * smoothstep(0.800000012, 0.75, sdba)) * sdc4) * smoothstep(0.170000002, 0.100000001, sdb9));
float s15b7 = (0.5 + (0.5 * sin(((atan_emu((sdb9 - 0.0120000001), (sdba - 0.689999998)) * 9.0) + (sdd3 * 1.60000002)))));
float sdd8 = ((((s15b7 * s15b7) * smoothstep(1.89999998, 2.5, sdbf)) * smoothstep(0.159999996, 0.0500000007, length(vec2_ctor(sdb9, (sdba - 0.699999988))))) * sdd0);
float sdd9 = ((((sdd8 * 0.699999988) + (sdd5 * 0.800000012)) + sdd6) + (sdd7 * 0.800000012));
float sdda = (1.0 - smoothstep(4.0, 14.0, sdb5));
(scf6 += ((sdd9 * 0.00209999993) * sdb6));
float s143e = {0};
if (((((sdd5 + sdd6) + sdd7) + sdd8) > 0.0199999996))
{
(s143e = 1.0);
}
else
{
(s143e = 0.0);
}
(sdb1 *= (1.0 + (((0.109999999 * sdd9) - ((0.0549999997 * s143e) * smoothstep(0.300000012, 0.0, sdd9))) * sdda)));
float sddb = (max((exp(((-dot(vec2_ctor((sdbe * sdbd), (sdba - 0.5)), vec2_ctor((sdbe * sdbd), (sdba - 0.5)))) / 0.00319999992)) * step(sdbf, 1.39999998)), ((exp((((-(sdba - 0.74000001)) * (sdba - 0.74000001)) / 0.00359999994)) * sdc5) * 0.800000012)) * (0.400000006 + (0.600000024 * sdb7)));
(sdb1 = lerp(sdb1, ((sdb1 * 1.17999995) + 0.00800000038), (sddb * 0.550000012)));
(scf1 = clamp((scf1 - (0.0900000036 * sddb)), 0.550000012, 0.949999988));
}
void f_stampaNeve_int(inout float3 sddd, in float3 sdde, in float3 sddf, in float3 sde0, in int sde1, in bool sde2, in float sde3, in float sde4, in float sde5, in float sde6, in float sde7, in float sde8, in float sde9, in float sdea, in float sdeb)
{
float3 sdec = _uvRest;
float sded = dot(sddd, float3(0.300000012, 0.550000012, 0.150000006));
float3 s143f = {0, 0, 0};
if ((sded < 0.0399999991))
{
(s143f = ((sddd * 1.89999998) + 0.0140000004));
}
else
{
(s143f = (sddd * 0.660000026));
}
float3 sdee = s143f;
float sdef = atan_emu(sdec.x, (sdec.z + 0.00999999978));
if ((sde1 == 0))
{
float2 s1440 = {0, 0};
if (sde2)
{
(s1440 = vec2_ctor((sdec.z * 1.5), ((sdec.y - abs(sdec.x)) * 0.800000012)));
}
else
{
(s1440 = vec2_ctor((sdef * 0.170000002), sdec.y));
}
float2 sdf0 = (s1440 * 11.0);
(sdf0 += (0.600000024 * vec2_ctor(f_onde((sdf0 * 0.600000024)), f_onde(((sdf0 * 0.600000024) + 5.0)))));
float2 sdf1 = floor(sdf0);
float2 sdf2 = frac(sdf0);
bool sdf3 = (f_caso(sdf1) > 0.5);
float s1441 = {0};
if (sdf3)
{
(s1441 = step(sdf2.x, sdf2.y));
}
else
{
(s1441 = (2.0 + step((1.0 - sdf2.x), sdf2.y)));
}
float sdf4 = f_caso((sdf1 + (s1441 * 17.0)));
(sddd = lerp(sddd, sdee, (step(0.449999988, sdf4) * 0.800000012)));
(sddd = lerp(sddd, sddf, (step(0.860000014, sdf4) * 0.899999976)));
}
if ((sde1 == 1))
{
{ for(int sdf5 = {0}; (sdf5 < 3); (sdf5++))
{
float sdf6 = ((sde3 + 0.075000003) + (0.0340000018 * float_ctor_int(sdf5)));
float3 s1442 = {0, 0, 0};
if ((sdf5 == 1))
{
(s1442 = sde0);
}
else
{
(s1442 = sddf);
}
(sddd = lerp(sddd, s1442, smoothstep(sde9, (-sde9), (abs(sdf6) - 0.0125000002))));
}
}
}
bool s1443 = (sde1 == 2);
if (s1443)
{
(s1443 = (!sde2));
}
if (s1443)
{
float sdf7 = ((abs((frac((sdef * 3.20000005)) - 0.5)) * 0.100000001) - 0.0250000004);
float sdf8 = ((sde4 - 0.075000003) + sdf7);
(sddd = lerp(sddd, sdde, ((smoothstep(sde9, (-sde9), (abs(sdf8) - 0.0170000009)) * step(0.0, sde4)) * step(sde5, 0.0))));
(sddd = lerp(sddd, sde0, ((smoothstep(sde9, (-sde9), (abs((sdf8 + 0.0399999991)) - 0.00700000022)) * step(0.0, sde4)) * step(sde5, 0.0))));
}
bool s1444 = (sde1 == 3);
if (s1444)
{
(s1444 = (!sde2));
}
if (s1444)
{
float sdf9 = ((f_onde(vec2_ctor(((sdec.z * 13.0) + (sdec.x * 9.0)), (sdec.y * 11.0))) * 0.699999988) + (f_onde(vec2_ctor((sdec.z * 31.0), (sdec.y * 27.0))) * 0.300000012));
float sdfa = frac((sdf9 * 9.0));
float sdfb = max((fwidth((sdf9 * 9.0)) * exp2(_uuScarto)), 0.0199999996);
(sddd = lerp(sddd, lerp(sddd, sde0, 0.550000012), ((smoothstep((0.100000001 + sdfb), 0.100000001, min(sdfa, (1.0 - sdfa))) * smoothstep(0.0, sde9, sde8)) * (1.0 - smoothstep(0.300000012, 0.899999976, sdfb)))));
}
if ((sde1 == 5))
{
float s1445 = {0};
if (sde2)
{
(s1445 = (sdec.y - abs(sdec.x)));
}
else
{
(s1445 = (sdec.y + (0.550000012 * abs(sdec.x))));
}
float sdfc = frac((s1445 * 15.0));
float sdfd = (((fwidth(sdec.y) * exp2(_uuScarto)) * 15.0) + 0.00999999978);
float sdfe = (smoothstep((0.5 + sdfd), (0.5 - sdfd), sdfc) * smoothstep(0.0, sdfd, sdfc));
if (sde2)
{
(sddd = lerp(sddd, sdee, (sdfe * 0.550000012)));
}
else
{
(sddd = lerp(sddd, sddf, ((sdfe * step(0.0, sde4)) * step(sde5, 0.0))));
}
}
bool s1447 = (sde1 == 6);
if (s1447)
{
(s1447 = (!sde2));
}
bool s1446 = s1447;
if (s1446)
{
(s1446 = (sde3 < -0.0500000007));
}
if (s1446)
{
float2 sdff = (vec2_ctor(((sdef * 0.155000001) + sdec.y), ((sdef * 0.155000001) - sdec.y)) * 17.0);
float2 se00 = abs((frac(sdff) - 0.5));
float se01 = (0.5 - max(se00.x, se00.y));
float se02 = max((sdeb * 0.0170000009), 0.0120000001);
float se03 = smoothstep((0.0500000007 + se02), 0.00999999978, se01);
(sddd *= (1.0 - ((0.300000012 * se03) * (1.0 - smoothstep(0.0500000007, 0.200000003, se02)))));
(scf6 += ((0.00159999996 * smoothstep(0.0, 0.300000012, se01)) * sdea));
}
}
void f_giaccaNeve_int(inout float3 se05, in float3 se06, in float3 se07, in float3 se08, in int se09, in bool se0a, in bool se0b, in float se0c, in float se0d, in float se0e, in float se0f, in float se10)
{
bool se11 = (_uvUvp.y > 0.644999981);
float s1448 = {0};
if (se11)
{
(s1448 = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s1448 = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float se12 = s1448;
float se13 = (1.0 - (4.0 * abs((frac((_uvUvp.x + 0.25)) - 0.5))));
float se14 = (1.0 - abs(se13));
float se15 = (se14 * se14);
float se16 = abs(_uvRest.x);
float se17 = dot(vec3_ctor((se16 - 0.209999993), (_uvRest.y - 1.42799997), _uvRest.z), float3(0.691999972, -0.699999988, 0.148000002));
bool se18 = (se09 > 6);
if (se18)
{
(se09 -= 7);
}
bool s1449 = (se09 == 2);
if ((!s1449))
{
(s1449 = (se09 == 5));
}
bool se19 = s1449;
float s144a = {0};
if (se19)
{
(s144a = ((se16 - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s144a = ((_uvRest.y - 1.38300002) + (0.419999987 * se16)));
}
float se1a = s144a;
if ((!se19))
{
(se1a += ((0.159999996 * smoothstep(-0.112000003, -0.0659999996, ((0.699999988 * (se16 - 0.209999993)) + (0.691999972 * (_uvRest.y - 1.42799997))))) * smoothstep(0.0350000001, 0.0850000009, se17)));
}
float se1b = (min(se1a, (0.136999995 - se17)) * 1.45000005);
float s144b = {0};
if (se11)
{
(s144b = (0.870000005 - se12));
}
else
{
(s144b = (se12 - 0.0850000009));
}
float se1c = s144b;
float se1d = max(0.000199999995, ((fwidth(se1b) * exp2(_uuScarto)) * 0.550000012));
float se1e = smoothstep((-se1d), se1d, se1b);
float se1f = (1.0 - smoothstep((-se1d), se1d, se1c));
float se20 = min(abs(se1b), abs(se1c));
float3 se21 = se06;
float se22 = (smoothstep((-se1d), se1d, (se1b + 0.0430000015)) - se1e);
if ((se09 >= 0))
{
float s144c = {0};
if (se11)
{
(s144c = se1b);
}
else
{
(s144c = ((se12 - 0.495000005) + (0.101999998 * se15)));
}
float se23 = s144c;
float s144d = {0};
if (se11)
{
(s144d = ((0.600000024 - se12) + (0.0659999996 * se13)));
}
else
{
(s144d = ((se12 - 0.660000026) + (0.129999995 * se15)));
}
float se24 = s144d;
float se25 = smoothstep((-se1d), se1d, se23);
float se26 = smoothstep((-se1d), se1d, se24);
float se27 = (((se14 - 0.600000024) + (0.140000001 * abs((se12 - 0.379999995)))) - (0.0920000002 * smoothstep(0.150000006, 0.550000012, se12)));
(se27 -= (0.899999976 * smoothstep(0.660000026, 0.800000012, se12)));
float se28 = smoothstep((-se1d), se1d, se27);
if ((se09 == 1))
{
(se21 = lerp(lerp(se06, se08, se22), se07, se1e));
}
if ((se09 == 2))
{
float3 s144e = {0, 0, 0};
if (se11)
{
(s144e = se06);
}
else
{
(s144e = lerp(lerp(se06, se07, se25), lerp(se06, se08, ((1.0 - se28) * ((1.0 - se1e) - se22))), se26));
}
(se21 = s144e);
}
if ((se09 == 3))
{
float s144f = {0};
if (se11)
{
(s144f = se1e);
}
else
{
(s144f = max(se1e, se28));
}
(se21 = lerp(se06, se07, s144f));
}
if ((se09 == 4))
{
(se21 = lerp(se07, se06, se26));
}
if ((se09 == 5))
{
float3 s1450 = {0, 0, 0};
if (se11)
{
(s1450 = se06);
}
else
{
(s1450 = lerp(lerp(se07, se08, se25), se06, se26));
}
(se21 = s1450);
}
if ((se09 == 6))
{
(se21 = lerp(se06, se08, se22));
}
if (se18)
{
f_stampaNeve_int(se21, se06, se07, se08, se09, se11, se1b, se23, se24, se14, se12, se27, se1d, se0d, se0c);
}
bool s1451 = (!se11);
if (s1451)
{
bool s1453 = (se09 == 2);
if ((!s1453))
{
(s1453 = (se09 == 4));
}
bool s1452 = s1453;
if ((!s1452))
{
(s1452 = (se09 == 5));
}
(s1451 = s1452);
}
if (s1451)
{
float s1454 = {0};
if ((se09 == 4))
{
(s1454 = abs(se24));
}
else
{
(s1454 = min(abs(se23), abs(se24)));
}
(se20 = min(se20, s1454));
}
bool s1455 = (se09 == 1);
if ((!s1455))
{
(s1455 = (se09 == 6));
}
if (s1455)
{
(se20 = min(se20, abs((se1b + 0.0430000015))));
}
float3 s1456 = {0, 0, 0};
bool s1457 = se11;
if (s1457)
{
bool s1458 = (se09 == 1);
if ((!s1458))
{
(s1458 = (se09 == 3));
}
(s1457 = s1458);
}
if (s1457)
{
(s1456 = se07);
}
else
{
(s1456 = se06);
}
float3 se29 = s1456;
float3 s1459 = {0, 0, 0};
bool s145a = (se09 == 4);
if (s145a)
{
(s145a = (!se11));
}
if (s145a)
{
(s1459 = se07);
}
else
{
float s145b = {0};
if (se11)
{
(s145b = 0.5);
}
else
{
(s145b = 0.550000012);
}
(s1459 = (se29 * s145b));
}
(se21 = lerp(se21, s1459, se1f));
float s145c = {0};
if (se11)
{
(s145c = ((se12 - 0.564999998) + (0.108000003 * se13)));
}
else
{
(s145c = (se27 - 0.0939999968));
}
float se2a = s145c;
bool s145d = se18;
if (s145d)
{
(s145d = (se09 == 1));
}
if (s145d)
{
(se2a = min(se2a, ((-se1b) - 0.200000003)));
}
float se2b = (smoothstep((-se1d), se1d, se2a) * (1.0 - se1f));
float se2c = (1.0 - smoothstep((0.0130000003 - se1d), (0.0130000003 + se1d), abs((se2a + 0.0250000004))));
float3 se2d = lerp((se21 * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s145e = {0, 0, 0};
if ((se09 == 0))
{
(s145e = se06);
}
else
{
float3 s145f = {0, 0, 0};
if ((se09 == 3))
{
(s145f = se07);
}
else
{
(s145f = se08);
}
(s145e = s145f);
}
float3 se2e = s145e;
if (se11)
{
(se21 = lerp(se21, se2d, (se2b * 0.899999976)));
(se21 = lerp(se21, se2e, (se2c * 0.910000026)));
}
else
{
(se21 = lerp(se21, se2d, (se2b * 0.74000001)));
(se21 = lerp(se21, se2e, (((se2c * 0.620000005) * (1.0 - se1e)) * (1.0 - se1f))));
}
if (se19)
{
float se2f = smoothstep((-se1d), se1d, (se1b + 0.0340000018));
float3 s1460 = {0, 0, 0};
if ((se09 == 5))
{
(s1460 = se08);
}
else
{
(s1460 = se06);
}
(se21 = lerp(se21, lerp(s1460, se07, se1e), se2f));
(se20 = min(se20, abs((se1b + 0.0340000018))));
}
(se20 = min(se20, abs(se2a)));
(se05 = lerp(se21, se05, se10));
}
float s1461 = {0};
if (se11)
{
(s1461 = 570.0);
}
else
{
(s1461 = 745.0);
}
float se30 = (se20 * s1461);
float s1462 = {0};
if (se11)
{
(s1462 = 840.0);
}
else
{
(s1462 = 1280.0);
}
float se31 = (_uvUvp.x * s1462);
float se32 = (1.0 - smoothstep(0.850000024, 2.0999999, se0c));
float se33 = (1.0 - smoothstep(0.349999994, (2.79999995 + (se0c * 0.379999995)), se30));
float se34 = min(abs((se30 - 3.0)), abs((se30 - 7.5)));
float se35 = (1.0 - smoothstep(0.280000001, 1.29999995, se34));
float se36 = ((se35 * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((se31 / 3.5999999)) - 0.5))))) * se32);
float se37 = ((1.0 - smoothstep(2.0, 11.0, se0c)) * (1.0 - se10));
float s1463 = {0};
if (se11)
{
(s1463 = 0.0);
}
else
{
(s1463 = (smoothstep(0.720000029, 0.954999983, se14) * (1.0 - smoothstep(0.639999986, 0.74000001, se12))));
}
float se38 = max(se1f, s1463);
float se39 = ((se1f * abs((frac((se31 / 3.79999995)) - 0.5))) * se32);
float se3a = ((((0.000339999999 * se36) - (0.000560000015 * se33)) - ((0.000220000002 * se35) * se32)) + (0.000390000001 * se39));
(scf6 += ((se3a * se37) * se0d));
(scf3 *= (1.0 - ((0.25999999 * se33) * se37)));
(se05 *= ((1.0 - (0.0700000003 * se38)) - (se37 * (((0.25 * se33) + ((0.119999997 * se35) * se32)) + (0.25 * se39)))));
(se05 = lerp(se05, min(float3(0.839999974, 0.839999974, 0.839999974), ((se05 * 1.49000001) + 0.0460000001)), ((se36 * 0.769999981) * se37)));
float s1464 = {0};
if (se0a)
{
(s1464 = 0.785000026);
}
else
{
float s1465 = {0};
if (se0b)
{
(s1465 = 0.833999991);
}
else
{
(s1465 = 0.875999987);
}
(s1464 = s1465);
}
float se3b = s1464;
float se3c = lerp(0.5, se0e, (1.0 - smoothstep(0.649999976, 3.0, se0c)));
float se3d = ((se0f - 0.5) * (1.0 - smoothstep(3.0, 11.0, se0c)));
(scf1 = clamp((((se3b + (0.0799999982 * se38)) + (0.0759999976 * (se3c - 0.5))) - (0.0820000023 * se3d)), 0.649999976, 0.949999988));
float s1466 = {0};
if (se0a)
{
(s1466 = 0.159999996);
}
else
{
float s1467 = {0};
if (se0b)
{
(s1467 = 0.219999999);
}
else
{
(s1467 = 0.319999993);
}
(s1466 = s1467);
}
(scf4 = s1466);
float s1468 = {0};
if (se0a)
{
(s1468 = 0.790000021);
}
else
{
(s1468 = 1.0);
}
(scf0 = s1468);
float s1469 = {0};
if (se0a)
{
(s1469 = 0.135000005);
}
else
{
(s1469 = 0.0820000023);
}
(se05 *= (1.0 + (s1469 * se3d)));
}
void f_bottoncino(inout float3 se65, in float2 se66, in float se67, in float3 se68, in float se69)
{
float se6a = (length(se66) / se67);
if ((se6a > 1.60000002))
{
return;
}
float se6b = max((fwidth(se6a) * exp2(_uuScarto)), 0.0199999996);
float se6c = smoothstep((1.0 + se6b), (1.0 - se6b), se6a);
float2 se6d = ((abs(se66) / se67) - 0.239999995);
(se65 = lerp((se65 * (1.0 - (0.300000012 * smoothstep(1.60000002, 1.0, se6a)))), ((se68 * (0.800000012 + (0.349999994 * smoothstep(0.620000005, 0.800000012, se6a)))) * (1.0 - (0.75 * smoothstep((0.159999996 + se6b), (0.159999996 - se6b), length(se6d))))), se6c));
(scf1 = lerp(scf1, 0.340000004, se6c));
(scf0 *= (1.0 - se6c));
(scf6 += ((0.00109999999 * smoothstep(1.04999995, 0.850000024, se6a)) * se69));
}
void f_collettoGente(inout float3 se6f, in bool se70, in float se71, in float se72)
{
if (se70)
{
float se73 = abs(_uvRest.x);
float se74 = sin(((_uvRest.x * 9000.0) + (_uvRest.y * 5200.0)));
(se6f = ((float3(0.360000014, 0.0199999996, 0.0340000018) * (0.860000014 + (0.200000003 * f_onde((_uvRest.xy * 190.0))))) * (1.0 - ((0.349999994 * smoothstep(0.0160000008, 0.00800000038, se73)) * step(0.00779999979, se73)))));
(scf6 += ((3.9999999e-05 * se74) * se72));
(scf1 = 0.460000008);
return;
}
float se75 = ((_uvUvp.y - 0.981999993) * 3333.30005);
if ((se75 < 14.0))
{
f_cuciCalzone(se6f, se75, (_uvRest.x + _uvRest.z), se71, se72);
}
(se6f *= 1.03999996);
(scf6 += (((4.99999987e-05 * sin((((_uvRest.x + _uvRest.y) + _uvRest.z) * 7000.0))) * se72) * (1.0 - smoothstep(0.200000003, 0.600000024, se71))));
}
void f_camiciaGente_int(inout float3 se77, in float3 se78, in int se79, in float se7a, in float se7b, in bool se7c)
{
float3 se7d = _uvRest;
float se7e = abs(se7d.x);
float se7f = se7d.y;
float se80 = max(0.00039999999, (se7a * 0.000600000028));
float se81 = ((((se7e - 0.209999993) * 0.694999993) - ((se7f - 1.42799997) * 0.703000009)) + (se7d.z * 0.149000004));
bool se82 = (_uvUvp.y > 0.644999981);
bool s146a = (se7d.z > 0.0);
if (s146a)
{
(s146a = (!se82));
}
bool se83 = s146a;
if ((se79 == 3))
{
if (se83)
{
float se84 = max(max(((se7e - 0.125) + ((0.100000001 * smoothstep(1.01999998, 1.13499999, se7f)) * 0.550000012)), (se7f - 1.13499999)), (0.985000014 - se7f));
if ((abs(se84) < 0.0140000004))
{
f_cuciCalzone(se77, ((-se84) * 1000.0), (se7f + se7d.x), se7a, se7b);
}
if ((se84 < 0.0))
{
(scf6 += (0.00120000006 * se7b));
}
float2 se85 = vec2_ctor((se7d.x / 0.0135000004), (se7f - 1.245));
float se86 = floor(se85.x);
float se87 = (0.0120000001 + ((0.0850000009 * pow(f_caso(vec2_ctor(se86, 3.70000005)), 1.39999998)) * exp((((-se86) * se86) * 0.0120000001))));
float se88 = step(0.239999995, frac(((se7f - 1.245) * 110.0)));
float se89 = ((((step(abs((se86 + 0.5)), 8.0) * step(0.180000007, frac(se85.x))) * step(0.0, se85.y)) * step(se85.y, se87)) * lerp(se88, 0.75999999, smoothstep(2.0, 5.0, se7a)));
(se77 = lerp(se77, lerp(se78, float3(0.850000024, 0.850000024, 0.850000024), (0.550000012 * smoothstep(0.0, 0.0900000036, se85.y))), (se89 * 0.920000017)));
(scf1 = lerp(scf1, 0.479999989, se89));
float se8a = abs(((se7e - 0.0280000009) - ((0.00999999978 * sin(((se7f * 60.0) + (se7d.x * 40.0)))) * 0.400000006)));
float se8b = ((smoothstep((0.0027999999 + se80), (0.0027999999 - se80), se8a) * step((1.33500004 + (0.0199999996 * step(0.0, se7d.x))), se7f)) * step(se7f, 1.47000003));
(se77 = lerp(se77, (float3(0.620000005, 0.620000005, 0.620000005) * (0.600000024 + (0.400000006 * step(0.5, frac((se7f * 260.0)))))), se8b));
(scf6 += ((0.00139999995 * se8b) * se7b));
}
return;
}
float3 se8c = se77;
bool se8d = (se79 == 2);
float se8e = sin(((_uvUvp.x + _uvUvp.y) * 8000.0));
(scf6 += (((4.99999987e-05 * se8e) * se7b) * (1.0 - smoothstep(0.200000003, 0.600000024, se7a))));
if (se83)
{
float se8f = smoothstep(4.0, 7.0, se7a);
float se90 = max((((1.39199996 + ((0.620000005 * abs((se7e - 0.0520000011))) * step(0.0520000011, se7e))) + (1.25 * max(0.0, (0.0520000011 - se7e)))) - se7f), (0.00400000019 - se7e));
float se91 = (smoothstep(se80, (-se80), se90) * se8f);
if ((se91 < 0.5))
{
if ((abs((se7e - 0.0160000008)) < 0.00899999961))
{
f_cuciCalzone(se77, (((0.0160000008 - se7e) * 1000.0) + 2.0), se7f, se7a, se7b);
}
(scf6 += ((0.000600000028 * smoothstep(0.0164999999, 0.0149999997, se7e)) * se7b));
float se92 = ((se7f - 1.35500002) / 0.0780000016);
float se93 = floor((se92 + 0.5));
if ((se93 <= 0.0))
{
f_bottoncino(se77, vec2_ctor(se7d.x, ((se92 - se93) * 0.0780000016)), 0.0055999998, float3(0.74000001, 0.720000029, 0.660000026), se7b);
}
}
bool s146b = (!se8d);
if (s146b)
{
(s146b = (!se7c));
}
if (s146b)
{
float2 se94 = vec2_ctor((se7e - 0.0879999995), (se7f - 1.26199996));
float se95 = max((abs(se94.x) - 0.0460000001), max((se94.y - 0.0520000011), ((-0.0520000011 - se94.y) + ((0.00999999978 * abs(se94.x)) / 0.0460000001))));
float se96 = (se7f - (1.29200006 - (0.0120000001 * (1.0 - (abs(se94.x) / 0.0460000001)))));
if ((abs(se95) < 0.0120000001))
{
f_cuciCalzone(se77, ((-se95) * 1000.0), (se94.x + se94.y), se7a, se7b);
}
if ((se95 < 0.0))
{
(scf6 += (0.000699999975 * se7b));
if ((abs(se96) < 0.00999999978))
{
f_cuciCalzone(se77, (se96 * 1000.0), se94.x, se7a, se7b);
}
f_bottoncino(se77, (se94 - float2(0.0, 0.0370000005)), 0.00499999989, float3(0.74000001, 0.720000029, 0.660000026), se7b);
}
}
(se77 = lerp((se77 * (1.0 - (((0.419999987 * smoothstep(0.0130000003, 0.0, se90)) * (1.0 - se91)) * se8f))), (se8c * 1.05999994), se91));
(scf6 += ((0.00159999996 * se91) * se7b));
}
else
{
bool s146c = (!se82);
if (s146c)
{
(s146c = (abs((se7f - 1.39199996)) < 0.0120000001));
}
if (s146c)
{
f_cuciCalzone(se77, ((1.39199996 - se7f) * 1000.0), se7d.x, se7a, se7b);
}
}
if (se82)
{
if ((abs((se81 - 0.425000012)) < 0.0120000001))
{
f_cuciCalzone(se77, ((se81 - 0.425000012) * 1000.0), se7d.z, se7a, se7b);
}
if ((se81 > 0.425000012))
{
(scf6 += (0.000899999985 * se7b));
}
}
bool s146d = se8d;
if (s146d)
{
(s146d = (!se82));
}
if (s146d)
{
float se97 = (se7e - max(0.0, ((se7f - 1.16499996) * 0.419999987)));
float se98 = (lerp(0.178000003, 0.128000006, smoothstep(1.22000003, 1.44000006, se7f)) - se7e);
float s146e = {0};
if (se83)
{
(s146e = min((se97 + ((0.000500000024 * step(se7f, 1.16499996)) * 40.0)), se98));
}
else
{
(s146e = se98);
}
float se99 = s146e;
float se9a = smoothstep((-se80), se80, se99);
if ((se7f < 1.16499996))
{
(se99 = se98);
(se9a = smoothstep((-se80), se80, se99));
}
float se9b = (abs((frac(((se7e + se7f) * 95.0)) - 0.5)) * 2.0);
float se9c = (1.0 - smoothstep(1.5, 4.0, se7a));
float s146f = {0};
if (se83)
{
(s146f = ((0.860000014 + (0.219999999 * lerp(0.5, se9b, se9c))) + (0.159999996 * f_onde((se7d.xy * 300.0)))));
}
else
{
(s146f = 0.720000029);
}
float3 se9d = (se78 * s146f);
(se77 = lerp((se77 * (1.0 - ((0.280000001 * smoothstep(-0.00999999978, 0.0, se99)) * (1.0 - se9a)))), se9d, se9a));
float s1470 = {0};
if (se83)
{
(s1470 = ((9.99999975e-05 * se9b) * se9a));
}
else
{
(s1470 = 0.0);
}
(scf6 += (((0.00209999993 * se9a) + s1470) * se7b));
float s1471 = {0};
if (se83)
{
(s1471 = 0.899999976);
}
else
{
(s1471 = 0.5);
}
(scf1 = lerp(scf1, s1471, se9a));
if ((se9a > 0.5))
{
if ((se99 < 0.0120000001))
{
f_cuciCalzone(se77, (se99 * 1000.0), se7f, se7a, se7b);
}
if (se83)
{
bool s1473 = (se7f < 1.16499996);
if (s1473)
{
(s1473 = (se7d.x > -0.00400000019));
}
bool s1472 = s1473;
if (s1472)
{
(s1472 = (se7d.x < 0.0120000001));
}
if (s1472)
{
f_cuciCalzone(se77, ((se7d.x - 0.00200000009) * -1000.0), se7f, se7a, se7b);
}
float se9e = ((se7f - 1.13999999) / 0.0480000004);
float se9f = floor((se9e + 0.5));
if ((se9f <= 0.0))
{
f_bottoncino(se77, vec2_ctor((se7d.x + 0.00600000005), ((se9e - se9f) * 0.0480000004)), 0.00680000009, float3(0.460000008, 0.400000006, 0.300000012), se7b);
}
float sea0 = ((se7f - 1.07500005) - (0.159999996 * (se7e - 0.0900000036)));
float sea1 = (abs((se7e - 0.0920000002)) - 0.0359999985);
float sea2 = max(sea1, (abs(sea0) - 0.00650000013));
(se77 = lerp(se77, ((se78 * 1.70000005) + 0.0120000001), smoothstep(se80, (-se80), sea2)));
(se77 *= (1.0 - (0.5 * smoothstep((0.00219999999 + se80), 0.00079999998, abs(sea2)))));
(scf6 += ((0.00079999998 * smoothstep(se80, (-se80), sea2)) * se7b));
if ((se7d.x > 0.0))
{
float2 sea3 = (vec2_ctor((se7e - 0.0939999968), (se7f - 1.09599996)) / float2(0.0149999997, 0.0140000004));
float sea4 = max(((abs(sea3.x) - 1.0) + (0.349999994 * sea3.y)), max((-sea3.y), ((sea3.y - 1.0) + (0.5 * abs(sin((sea3.x * 5.0)))))));
(se77 = lerp(se77, float3(0.720000029, 0.699999988, 0.660000026), smoothstep(0.0599999987, -0.0599999987, sea4)));
}
}
else
{
float sea5 = abs((se7f - 1.09500003));
(se77 = lerp(se77, (se78 * 1.04999995), smoothstep((0.0130000003 + se80), (0.0130000003 - se80), sea5)));
if ((abs((sea5 - 0.0130000003)) < 0.00800000038))
{
f_cuciCalzone(se77, ((0.0130000003 - sea5) * 1000.0), se7d.x, se7a, se7b);
}
float sea6 = max((abs((se7e - 0.0)) - 0.0140000004), (abs(sea5) - 0.0170000009));
(se77 = lerp(se77, float3(0.400000006, 0.360000014, 0.280000001), smoothstep(se80, (-se80), (abs(sea6) - 0.00219999999))));
}
}
if (se83)
{
float2 sea7 = vec2_ctor(se7e, (se7f - 1.39999998));
float sea8 = max((se7e - 0.0500000007), ((abs(sea7.y) - 0.00700000022) - (0.300000012 * se7e)));
float sea9 = (smoothstep(se80, (-se80), sea8) * smoothstep(4.0, 7.0, se7a));
float3 seaa = (float3(0.300000012, 0.0219999999, 0.0350000001) * (0.75 + (0.5 * smoothstep(0.0, 0.0500000007, se7e))));
(se77 = lerp(se77, lerp(seaa, (seaa * 0.550000012), smoothstep(0.00899999961, 0.00600000005, se7e)), sea9));
(scf6 += ((0.00319999992 * sea9) * se7b));
(scf1 = lerp(scf1, 0.460000008, sea9));
}
}
}
void f_cuoioGente(inout float3 seac, in float sead, in float seae)
{
float3 seaf = _uvRest;
float3 seb0 = {0.5, 0.430000007, 0.25};
float seb1 = abs(seaf.x);
float seb2 = seaf.y;
float seb3 = max(0.00039999999, (sead * 0.000600000028));
float seb4 = (seaf.z + 0.00400000019);
if ((seaf.z > 0.0))
{
float seb6 = max((seb1 - 0.0719999969), (0.845000029 - seb2));
bool s1474 = (abs(seb6) < 0.0120000001);
if (s1474)
{
(s1474 = (seb2 < 0.964999974));
}
if (s1474)
{
f_cuciCalzone(seac, (seb6 * -1000.0), (seb2 + seaf.x), sead, seae);
}
bool s1475 = (seb6 < 0.0);
if (s1475)
{
(s1475 = (seb2 < 0.964999974));
}
if (s1475)
{
(scf6 += (0.00120000006 * seae));
}
f_bottoncino(seac, vec2_ctor((seb1 - 0.0599999987), (seb2 - 0.948000014)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), seae);
f_bottoncino(seac, vec2_ctor((seb1 - 0.0599999987), (seb2 - 0.861999989)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), seae);
{ for(int seb7 = {0}; (seb7 < 2); (seb7++))
{
float2 s1476 = {0, 0};
if ((seb7 == 0))
{
(s1476 = vec2_ctor(seb1, (seb2 - 0.90200001)));
}
else
{
(s1476 = vec2_ctor((seb1 - 0.108000003), (seb2 - 0.800000012)));
}
float2 seb8 = s1476;
float seb9 = length(seb8);
float seba = atan_emu(seb8.y, seb8.x);
float sebb = (seb9 - (0.0209999997 * (0.519999981 + (0.479999989 * abs(cos((seba * 3.0)))))));
float sebc = (smoothstep(seb3, (-seb3), sebb) * (0.720000029 + ((0.280000001 * step(0.5, frac((seb9 * 420.0)))) * (1.0 - smoothstep(1.0, 3.0, sead)))));
float2 sebd = vec2_ctor((abs(seb8.x) - 0.0379999988), ((seb8.y + (0.100000001 * abs(seb8.x))) - 0.00400000019));
float sebe = min((abs(sebd.y) - 0.00120000006), (length(vec2_ctor((mod_emu((sebd.x + 0.00600000005), 0.0120000001) - 0.00600000005), (abs(sebd.y) - 0.00549999997))) - 0.00319999992));
(sebc = max(sebc, (smoothstep(seb3, (-seb3), max(sebe, (abs(sebd.x) - 0.0170000009))) * float_ctor((seb7 == 0)))));
(seac = lerp(seac, seb0, (sebc * 0.850000024)));
(seac = lerp(seac, float3(0.449999988, 0.280000001, 0.0399999991), smoothstep((0.00549999997 + seb3), (0.00549999997 - seb3), seb9)));
(scf6 += ((0.00079999998 * sebc) * seae));
}
}
}
if ((seb1 > 0.100000001))
{
float sebf = abs(seb4);
bool s1477 = (sebf < 0.0120000001);
if (s1477)
{
(s1477 = (seb2 > 0.560000002));
}
if (s1477)
{
f_cuciCalzone(seac, (seb4 * 1000.0), seb2, sead, seae);
}
float sec0 = ((seb2 - 0.5) / 0.0130000003);
float sec1 = ((step(0.0, sec0) * step(sec0, 6.0)) * step(sebf, 0.0109999999));
float sec2 = abs((((abs((frac(sec0) - 0.5)) * 2.0) * 0.0109999999) - sebf));
(seac = lerp(seac, (seb0 * 1.10000002), (sec1 * smoothstep((0.00139999995 + seb3), (0.00139999995 - seb3), sec2))));
(scf6 += (((0.00079999998 * sec1) * smoothstep(0.00200000009, 0.00079999998, sec2)) * seae));
}
float sec3 = smoothstep(0.449999988, 0.800000012, f_onde(((seaf.xy * 14.0) + (seaf.z * 9.0))));
(scf1 = clamp((scf1 - (0.159999996 * sec3)), 0.379999995, 0.949999988));
(seac *= (0.930000007 + (0.159999996 * sec3)));
}
float3 f_mimeticaGente(in float3 sec5, in float3 sec6)
{
float3 sec7 = _uvRest;
float2 sec8 = vec2_ctor(((atan_emu(sec7.x, (sec7.z + 0.00999999978)) * 0.170000002) + (sec7.x * 0.5)), sec7.y);
float sec9 = (f_onde((sec8 * 90.0)) * 0.100000001);
float seca = (f_onde((sec8 * float2(13.0, 19.0))) + sec9);
float secb = (f_onde(((sec8 * float2(17.0, 24.0)) + 31.0)) + sec9);
float secc = (f_onde(((sec8 * float2(24.0, 33.0)) + 73.0)) + sec9);
float3 secd = sec5;
(secd = lerp(secd, ((sec5 * 1.75) + float3(0.0299999993, 0.0260000005, 0.00600000005)), smoothstep(0.620000005, 0.63499999, secb)));
(secd = lerp(secd, float3(0.0599999987, 0.0419999994, 0.0260000005), smoothstep(0.660000026, 0.675000012, seca)));
return lerp(secd, (sec6 * 0.449999988), smoothstep(0.75999999, 0.774999976, secc));
}
void f_divisaGente_int(inout float3 secf, in int sed0, in float sed1, in float sed2)
{
float3 sed3 = _uvRest;
float3 sed4 = {0.519999981, 0.550000012, 0.579999983};
float sed5 = abs(sed3.x);
float sed6 = sed3.y;
float sed7 = max(0.00039999999, (sed1 * 0.000600000028));
float sed8 = ((((sed5 - 0.209999993) * 0.694999993) - ((sed6 - 1.42799997) * 0.703000009)) + (sed3.z * 0.149000004));
float sed9 = (1.0 - smoothstep(2.0, 6.0, sed1));
bool seda = (_uvUvp.y > 0.644999981);
if ((sed0 == 0))
{
float sedb = max((abs((sed8 - 0.335000008)) - 0.0520000011), (abs((sed3.z + 0.0120000001)) - 0.075000003));
float sedc = max((abs(((sed6 - 1.40499997) + (0.25 * (sed5 - 0.100000001)))) - 0.0280000009), (abs((sed5 - 0.104999997)) - 0.0500000007));
float s1478 = {0};
if (seda)
{
(s1478 = (smoothstep(sed7, (-sed7), sedb) * step(sed3.z, 0.0199999996)));
}
else
{
float s1479 = {0};
if ((sed3.z > 0.0))
{
(s1479 = 0.0);
}
else
{
(s1479 = smoothstep(sed7, (-sed7), sedc));
}
(s1478 = s1479);
}
float sedd = s1478;
float s147a = {0};
if (seda)
{
(s147a = sed8);
}
else
{
(s147a = sed6);
}
float sede = s147a;
float sedf = (abs((frac((sede * 72.0)) - 0.5)) * 2.0);
(secf *= (1.0 - (((sedd * sed9) * 0.340000004) * smoothstep(0.720000029, 1.0, sedf))));
(scf6 += (((sedd * 0.0013) * (1.0 - (sedf * sedf))) * sed2));
bool s147c = seda;
if (s147c)
{
(s147c = (abs(sedb) < 0.00999999978));
}
bool s147b = s147c;
if (s147b)
{
(s147b = (sed3.z < 0.0199999996));
}
if (s147b)
{
f_cuciCalzone(secf, ((-sedb) * 1000.0), sed8, sed1, sed2);
}
bool s147d = (!seda);
if (s147d)
{
(s147d = (sed3.z > 0.0));
}
if (s147d)
{
float see0 = max((abs(((sed5 - 0.0460000001) - (0.300000012 * (sed6 - 1.46200001)))) - 0.00949999969), (abs((sed6 - 1.46200001)) - 0.0160000008));
float see1 = smoothstep(sed7, (-sed7), see0);
(secf = lerp(secf, (sed4 * (0.720000029 + ((0.400000006 * step(0.5, frac(((sed6 + sed5) * 420.0)))) * sed9))), see1));
(scf2 = lerp(scf2, 0.5, see1));
(scf1 = lerp(scf1, 0.349999994, see1));
(scf6 += ((0.00120000006 * see1) * sed2));
float2 see2 = vec2_ctor((sed3.x - 0.0879999995), (sed6 - 1.31900001));
float see3 = max((abs(see2.x) - 0.0460000001), (abs(see2.y) - 0.00850000046));
float see4 = smoothstep(sed7, (-sed7), see3);
(secf = lerp(secf, (secf * 0.449999988), see4));
float see5 = (((step(0.300000012, frac((see2.x * 150.0))) * step(0.349999994, f_caso(vec2_ctor(floor((see2.x * 150.0)), 2.0)))) * step(abs(see2.y), 0.00419999985)) * step(abs(see2.x), 0.0359999985));
(secf = lerp(secf, float3(0.660000026, 0.660000026, 0.660000026), (((see4 * see5) * 0.800000012) * sed9)));
if ((abs(see3) < 0.00600000005))
{
f_cuciCalzone(secf, ((-see3) * 1000.0), (see2.x + see2.y), sed1, sed2);
}
}
}
else
{
float see6 = abs((sed6 - 0.335000008));
float see7 = smoothstep((0.0135000004 + sed7), (0.0135000004 - sed7), see6);
(secf = lerp(secf, (sed4 * (0.860000014 + ((0.219999999 * step(0.5, frac((((sed5 + sed3.z) + sed6) * 260.0)))) * sed9))), see7));
(scf1 = lerp(scf1, 0.360000014, see7));
(scf0 *= (1.0 - see7));
if ((abs((see6 - 0.0135000004)) < 0.00800000038))
{
f_cuciCalzone(secf, ((0.0135000004 - see6) * 1000.0), (sed3.x + sed3.z), sed1, sed2);
}
}
}
float f_coperto(in float3 seec, in float seed)
{
float seee = abs(seec.x);
float seef = (((seee - 0.209999993) * 0.694999993) - ((seec.y - 1.42799997) * 0.703000009));
float sef0 = (((seee - 0.209999993) * 0.703000009) + ((seec.y - 1.42799997) * 0.694999993));
bool s147e = (seef > 0.0149999997);
if (s147e)
{
(s147e = (sef0 > -0.115000002));
}
bool sef1 = s147e;
bool s147f = sef1;
if (s147f)
{
(s147f = (seec.x < 0.0));
}
if (s147f)
{
return (seef - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, seed))));
}
if (sef1)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, seed)) - seef) - 0.0199999996);
}
float sef2 = atan_emu(seec.x, (-seec.z));
float sef3 = max(0.100000001, length(seec.xz));
float sef4 = smoothstep(0.860000014, 1.0, seed);
float sef5 = ((seec.y - 0.800000012) / 0.720000029);
float sef6 = lerp(0.620000005, 0.0, smoothstep((sef5 - 0.100000001), (sef5 + 0.219999999), (sef4 * 1.25)));
float sef7 = (3.14159989 - sef6);
if ((sef2 < 0.0))
{
return ((sef2 + lerp(1.35000002, sef7, smoothstep(0.200000003, 0.419999987, seed))) * sef3);
}
return ((lerp(-0.400000006, sef7, smoothstep(0.300000012, 0.839999974, seed)) - sef2) * sef3);
}
void f_copreVia_int_int(in int sef9, in int sefa)
{
if ((_uvPortato > 0.5))
{
bool s1480 = (_uvCopre.y < 0.999000013);
if (s1480)
{
(s1480 = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s1480)
{
discard;
}
return;
}
bool s1488 = (_uvCopre.y > 0.00999999978);
if (s1488)
{
(s1488 = (_uvCopre.w > 0.5));
}
bool s1487 = s1488;
if (s1487)
{
(s1487 = (sefa != 8));
}
bool s1486 = s1487;
if (s1486)
{
(s1486 = (sefa != 20));
}
bool s1485 = s1486;
if (s1485)
{
(s1485 = (sefa != 6));
}
bool s1484 = s1485;
if (s1484)
{
(s1484 = (sef9 != 3));
}
bool s1483 = s1484;
if (s1483)
{
(s1483 = (sef9 != 12));
}
bool s1482 = s1483;
if (s1482)
{
bool s1489 = (_uvChi.x > 24.5);
if (s1489)
{
(s1489 = (_uvChi.x < 44.5));
}
(s1482 = (!s1489));
}
bool s1481 = s1482;
if (s1481)
{
bool s148a = (_uvChi.x > 44.5);
if (s148a)
{
(s148a = (_uvChi.x < 49.5));
}
(s1481 = (!s148a));
}
if (s1481)
{
float sefb = abs(_uvRest.x);
float sefc = (((sefb - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float sefd = (((sefb - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s148b = (sefc > 0.0149999997);
if (s148b)
{
(s148b = (sefd > -0.115000002));
}
bool sefe = s148b;
bool s148d = {0};
if (sefe)
{
(s148d = (sefc < 0.460000008));
}
else
{
bool s148e = (_uvRest.y > 0.899999976);
if (s148e)
{
bool s148f = (_uvRest.y < 1.42499995);
if ((!s148f))
{
bool s1490 = (sefb > 0.104999997);
if (s1490)
{
(s1490 = (_uvRest.y < 1.52999997));
}
(s148f = s1490);
}
(s148e = s148f);
}
(s148d = s148e);
}
bool s148c = s148d;
if (s148c)
{
(s148c = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s148c)
{
discard;
}
}
bool s1492 = (_uvCopre.x > 0.75);
if (s1492)
{
bool s1493 = (sefa == 20);
if ((!s1493))
{
bool s1494 = (_uvChi.x > 34.5);
if (s1494)
{
(s1494 = (_uvChi.x < 39.5));
}
(s1493 = s1494);
}
(s1492 = s1493);
}
bool s1491 = s1492;
if (s1491)
{
(s1491 = (_uvRest.y > 1.51999998));
}
if (s1491)
{
float2 seff = (_uvRest.yz - float2(1.53999996, 0.0160000008));
float sf00 = atan_emu(seff.x, seff.y);
float sf01 = pow(min(1.0, (abs(_uvRest.x) / (0.108000003 + (_uvCopre.z * 0.600000024)))), 1.61300004);
float sf02 = ((lerp(0.284000009, 0.128000006, smoothstep(1.5, 3.51999998, sf00)) + _uvCopre.z) * pow(max(0.0, (1.0 - (sf01 * sf01))), 0.289999992));
if ((sf00 < -0.600000024))
{
(sf00 += 6.28318024);
}
bool s1495 = (sf00 > 1.25999999);
if (s1495)
{
(s1495 = (length(seff) > (sf02 - 0.00700000022)));
}
if (s1495)
{
discard;
}
}
bool s1499 = (_uvCopre.x > 0.819999993);
if (s1499)
{
(s1499 = (sefa == 20));
}
bool s1498 = s1499;
if (s1498)
{
(s1498 = (_uvChi.x < 9.5));
}
bool s1497 = s1498;
if (s1497)
{
(s1497 = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s1496 = s1497;
if (s1496)
{
(s1496 = (_uvRest.y > 1.39999998));
}
if (s1496)
{
discard;
}
}
float f_rumore3(in float3 sf04)
{
float3 sf05 = floor(sf04);
float3 sf06 = (sf04 - sf05);
(sf06 = ((sf06 * sf06) * (3.0 - (2.0 * sf06))));
int3 sf07 = (ivec3_ctor(sf05) & 31);
float4 sf08 = lerp(gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((sf07.x + (sf07.z * 32)), (sf07.y + 1152)), 0), gl_texture2DFetch(_uscritte, ivec2_ctor_int_int((sf07.x + (((sf07.z + 1) & 31) * 32)), (sf07.y + 1152)), 0), sf06.z);
float2 sf09 = lerp(sf08.xz, sf08.yw, sf06.x);
return lerp(sf09.x, sf09.y, sf06.y);
}
float f_cas3(in float3 sf0b)
{
(sf0b = frac((sf0b * float3(0.103100002, 0.103, 0.0973000005))));
(sf0b += dot(sf0b, (sf0b.yxz + 33.3300018)));
return frac(((sf0b.x + sf0b.y) * sf0b.z));
}
float f_grumi(in float3 sf0d)
{
return f_rumore3(sf0d);
}
float f_fiocco(in float3 sf0f, in float sf10)
{
float3 sf11 = floor(sf0f);
float3 sf12 = (frac(sf0f) - 0.5);
float sf13 = f_cas3((sf11 + 7.0));
float3 sf14 = ((vec3_ctor(f_cas3((sf11 + 11.0)), f_cas3((sf11 + 23.0)), f_cas3((sf11 + 37.0))) - 0.5) * 0.5);
float s149a = {0};
if ((sf13 < sf10))
{
(s149a = smoothstep((0.119999997 + ((0.25999999 * sf13) / max(sf10, 0.00999999978))), 0.0599999987, length((sf12 - sf14))));
}
else
{
(s149a = 0.0);
}
return s149a;
}
float4 f_tinta(in float sf16)
{
float4 sf17 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + sf16) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(sf17.xyz = pow(sf17.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return sf17;
}
float4 f_cella_int(in int sf19)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(sf19, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 sf1b)
{
float sf1c = (abs(sf1b.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - sf1b.y)) / 0.800000012)));
float sf1d = ((sf1b.y - (0.289999992 * sf1c)) + ((0.159999996 * sf1b.z) * sign(sf1b.x)));
float sf1e = ((sf1b.y - (0.439999998 * sf1c)) + (0.150000006 * sf1b.z));
float sf1f = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((sf1d - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((sf1d - 0.259000003))))));
float sf20 = smoothstep(-0.0599999987, 0.0799999982, sf1c);
return (((smoothstep(0.140000001, 0.180000007, sf1b.y) * sf1f) + ((0.00219999999 * sf20) * (1.0 - smoothstep(0.0, 0.0820000023, abs((sf1e - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * sf20))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((sf1b.y + (0.430000007 * sf1c)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 sf22)
{
float sf23 = abs(sf22.x);
float s149b = {0};
if ((sf22.x < 0.0))
{
(s149b = -1.0);
}
else
{
(s149b = 1.0);
}
float sf24 = s149b;
float sf25 = (f_storto((sf22 * 0.800000012)) + (0.349999994 * sf24));
float3 sf26 = (vec3_ctor(sf23, sf22.yz) - float3(0.209999993, 1.42799997, 0.0));
float sf27 = dot(sf26, float3(0.694999993, -0.703000009, 0.149000004));
float sf28 = smoothstep(0.165000007, 0.234999999, (sf23 - (max(0.0, (sf22.y - 1.39999998)) * 0.5)));
float s149c = {0};
if ((sf22.z > 0.0))
{
(s149c = 1.0);
}
else
{
(s149c = -0.699999988);
}
float sf29 = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, sf22.y)) * smoothstep(1.24000001, 1.08000004, sf22.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, sf23)))) * f_cresta((((sf22.y + ((0.180000007 * sf23) * s149c)) / 0.0719999969) + (0.449999988 * sf25))));
float sf2a = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, sf27)) * smoothstep(0.5, 0.439999998, sf27)) * f_cresta((((sf27 + (0.0299999993 * sin((atan_emu(sf26.z, (sf26.x + sf26.y)) + sf24)))) / 0.0659999996) + (0.400000006 * sf25))));
return lerp(sf29, sf2a, sf28);
}
float f_viva_int(in int sf2c, in float sf2d)
{
int s149d = {0};
if ((_uvRest.x < 0.0))
{
(s149d = 1);
}
else
{
(s149d = 0);
}
int sf2e = s149d;
float3 sf2f = _uvRest;
bool sf30 = (sf2c == 3);
float sf31 = abs(sf2f.x);
float sf32 = {0.0};
int s149e = {0};
if (sf30)
{
(s149e = 212);
}
else
{
(s149e = 196);
}
float4 sf33 = f_cella_int((s149e + sf2e));
int s149f = {0};
if (sf30)
{
(s149f = 194);
}
else
{
(s149f = 192);
}
float4 sf34 = f_cella_int((s149f + sf2e));
bool s14a0 = sf30;
if ((!s14a0))
{
(s14a0 = (sf31 > 0.25));
}
if (s14a0)
{
int s14a1 = {0};
if (sf30)
{
(s14a1 = 210);
}
else
{
(s14a1 = 208);
}
float s14a2 = {0};
if (sf30)
{
(s14a2 = 0.0799999982);
}
else
{
(s14a2 = 0.0579999983);
}
float s14a3 = {0};
if (sf30)
{
(s14a3 = 1.0);
}
else
{
(s14a3 = smoothstep(0.25, 0.289999992, sf31));
}
(sf32 = (f_pSnodo(sf2f, sf34.xyz, normalize((sf34.xyz - sf33.xyz)), f_cella_int((s14a1 + sf2e)).xyz, sf34.w, s14a2, sf2d) * s14a3));
}
if (sf30)
{
float s14a4 = {0};
bool s14a5 = (_uvChi.x > 24.5);
if (s14a5)
{
(s14a5 = (_uvChi.x < 29.5));
}
if (s14a5)
{
(s14a4 = f_pGamba_float4(sf2f, vec4_ctor(sf34.xyz, (sf34.w * (1.0 - (0.850000024 * smoothstep(10.0, 14.0, length(_uvViewPosition)))))), sf2d));
}
else
{
(s14a4 = 0.0);
}
(sf32 += ((f_pAnca_float4(sf2f, sf33, sf2d) * smoothstep(0.860000014, 0.800000012, sf2f.y)) + s14a4));
}
else
{
if ((sf31 < 0.340000004))
{
(sf32 += ((f_pSpalla_float4(sf2f, sf33, sf2d) * smoothstep(0.340000004, 0.289999992, sf31)) + (f_pVita_float4(sf2f, f_cella_int(214), sf2d) * smoothstep(0.239999995, 0.200000003, sf31))));
}
}
return sf32;
}
float4 f_grezza(in float sf36)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((sf36 + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 sf38)
{
return pow(sf38.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 sf3a)
{
float3 sf3b = frac((vec3_ctor(sf3a.xyx) * 0.103100002));
(sf3b += dot(sf3b, (sf3b.yzx + 33.3300018)));
return frac(((sf3b.x + sf3b.y) * sf3b.z));
}
float f_onde(in float2 sf3d)
{
float2 sf3e = floor(sf3d);
float2 sf3f = (sf3d - sf3e);
(sf3f = ((sf3f * sf3f) * (3.0 - (2.0 * sf3f))));
float4 sf40 = gl_texture2DFetch(_uscritte, ((ivec2_ctor(sf3e) & 511) + int2(0, 1536)), 0);
float2 sf41 = lerp(sf40.xz, sf40.yw, sf3f.x);
return lerp(sf41.x, sf41.y, sf3f.y);
}
float f_norve(in float2 sf43)
{
float2 sf44 = floor((abs((frac(sf43) - 0.5)) * 17.0));
float sf45 = (sf44.x + sf44.y);
float sf46 = (((step(sf45, 7.5) * step(0.5, abs((sf44.x - sf44.y)))) * step(1.5, abs((sf45 - 4.0)))) + step(sf45, 0.5));
return clamp((sf46 + (step(abs((sf45 - 8.0)), 0.400000006) * step(sf44.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int sf48, in float2 sf49, in float2 sf4a, in float sf4b)
{
float2 sf4c = (((sf49 - sf4a) / vec2_ctor(sf4b, (sf4b * 0.125))) + 0.5);
float2 sf4d = vec2_ctor(((sf4c.x + float_ctor_int((sf48 % 2))) * 0.5), (1.0 - (((float_ctor_int((sf48 / 2)) + 1.0) - sf4c.y) / 16.0)));
(sf4d.y *= 0.5);
float2 sf4e = (float2(0.5, 0.03125) * (1.0 - _uuPassoStampa));
float2 sf4f = gl_texture2DGrad(_uscritte, sf4d, (ddx(sf4c) * sf4e), (ddy(sf4c) * sf4e)).xy;
float2 s14a6 = {0, 0};
bool s14a9 = (sf4c.x < 0.0);
if ((!s14a9))
{
(s14a9 = (sf4c.x > 1.0));
}
bool s14a8 = s14a9;
if ((!s14a8))
{
(s14a8 = (sf4c.y < 0.0299999993));
}
bool s14a7 = s14a8;
if ((!s14a7))
{
(s14a7 = (sf4c.y > 0.970000029));
}
if (s14a7)
{
(s14a6 = float2(0.0, 0.0));
}
else
{
(s14a6 = sf4f);
}
return s14a6;
}
float3 f_fibraCapelli(in float sf51, in float sf52, in float sf53, in float sf54, in float sf55, in float sf56)
{
float sf57 = (sf53 * 2.39996004);
float sf58 = sin((sf57 + (sf52 * (5.30000019 + (3.9000001 * sf55)))));
float sf59 = (((sf51 * sf56) * (1.60000002 + (frac((sf53 * 0.617999971)) * 0.600000024))) + (sf58 * 0.340000004));
float sf5a = (fwidth(sf59) * exp2(_uuScarto));
float sf5b = (sf54 * (1.0 - smoothstep(0.180000007, 0.639999986, sf5a)));
if ((sf5b < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float sf5c = (1.0 - smoothstep(0.064000003, 0.239999995, sf5a));
float sf5d = ((sf59 * 6.28318501) + sf57);
float sf5e = sin(sf5d);
float sf5f = sin(((2.71000004 * sf5d) + (sf52 * 2.5999999)));
float sf60 = (((sf5e * 0.209999993) + ((sf5c * 0.104999997) * sf5f)) * sf5b);
return vec3_ctor((1.0 + sf60), (sf5b * ((0.239999995 * cos(sf5d)) + ((sf5c * 0.0900000036) * sf5f))), (sf5b * ((0.270000011 * sf58) + (0.159999996 * sf5e))));
}
float3 f_irideGente(in float3 sf62, in float3 sf63, in float2 sf64, in float sf65, in float sf66)
{
float2 sf67 = (sf64 - float2(0.262699991, 0.932200015));
float sf68 = length(sf67);
float sf69 = dot(sf62, float3(0.330000013, 0.330000013, 0.330000013));
float sf6a = (1.0 - smoothstep(1.70000005, 5.0, sf65));
float3 sf6b = (lerp(vec3_ctor(dot(sf63, float3(0.300000012, 0.550000012, 0.150000006))), sf63, 0.860000014) * ((sf69 * 3.0) + 0.0700000003));
float sf6c = max(length((fwidth(sf67) * exp2(_uuScarto))), 9.99999975e-05);
bool s14aa = (sf6a > 0.00999999978);
if (s14aa)
{
(s14aa = (sf68 < 0.0219999999));
}
if (s14aa)
{
float sf6d = (0.5 + (0.5 * clamp((sf67.y * 53.0), -1.0, 1.0)));
float sf6e = (1.0 - smoothstep(0.000449999992, 0.0027999999, sf6c));
float sf6f = atan_emu(sf67.y, (sf67.x + 9.99999997e-07));
float sf70 = ((sf6f * 41.0) + (2.0 * sin(((11.0 * sf6f) + (sf68 * 360.0)))));
float sf71 = ((0.189999998 * sin(sf70)) + (0.109999999 * sin(((65.0 * sf6f) + (sf68 * 437.0)))));
float sf72 = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sf68 - 0.0109999999) + (0.0013 * sin((sf6f * 14.0)))))));
(sf6b *= (1.0 + (sf6a * (((sf6d - 0.5) * 0.340000004) + (sf6e * (sf71 + (0.109999999 * sf72)))))));
}
float sf73 = smoothstep(0.0219999999, 0.0599999987, abs(sf67.x));
float3 sf74 = (sf62 * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), sf73));
(sf62 = lerp(sf74, sf6b, (1.0 - smoothstep(0.0175000001, 0.0205000006, sf68))));
(sf62 = lerp(sf62, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sf68))));
(sf62 *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sf68) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sf68)))));
(sf62 *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, sf67.y)) * lerp(1.0, 0.720000029, sf73)));
return (sf62 * (1.0 - ((0.270000011 * sf6a) * smoothstep(0.129999995, 0.5, sf66))));
}
void f_arcoGente(in float2 sf76, in float sf77, in float sf78, in float sf79, inout float sf7a, inout float sf7b, inout float sf7c)
{
float2 sf7d = (vec2_ctor(abs((sf76.x - 0.5)), sf76.y) * 1024.0);
float sf7e = max((fwidth(sf7d.x) * exp2(_uuScarto)), (fwidth(sf7d.y) * exp2(_uuScarto)));
bool s14ac = (sf7d.y < 192.0);
if ((!s14ac))
{
(s14ac = (sf7d.y > 338.0));
}
bool s14ab = s14ac;
if ((!s14ab))
{
(s14ab = (sf7d.x > 153.0));
}
if (s14ab)
{
return;
}
float sf7f = ((1.0 - smoothstep(1.39999998, 4.30000019, sf79)) * (1.0 - smoothstep(1.20000005, 4.0, sf7e)));
if ((sf7f < 0.00100000005))
{
return;
}
float sf80 = (smoothstep(13.0, 38.0, sf7d.x) * (1.0 - smoothstep(95.0, 126.0, sf7d.x)));
float sf81 = (sf7d.x - 71.0);
float sf82 = ((sf7d.y - 253.0) - ((0.00600000005 * sf81) * sf81));
float sf83 = ((1.0 - smoothstep(2.0, 10.0, abs(sf82))) * sf80);
float sf84 = ((sf7d.y - 274.0) - ((0.00999999978 * sf81) * sf81));
float sf85 = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sf84))) * sf80);
float sf86 = smoothstep(0.25, 4.0, abs(sf77));
float sf87 = (sf7d.x - 109.0);
float sf88 = (smoothstep(95.0, 114.0, sf7d.x) * (1.0 - smoothstep(119.0, 150.0, sf7d.x)));
float sf89 = (sf7d.y - 296.0);
float sf8a = (sf88 * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sf89 - (0.439999998 * sf87))), abs(((sf89 + (0.239999995 * sf87)) + 5.0))))));
float sf8b = ((((1.0 - smoothstep(1.0, 4.0, abs(((sf7d.x - 10.0) - ((sf7d.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sf7d.y)) * (1.0 - smoothstep(247.0, 266.0, sf7d.y))) * smoothstep(0.100000001, 2.0, (-sf77)));
float sf8c = (((0.550000012 * sf85) + (sf8a * ((0.360000014 * sf78) + (0.639999986 * sf86)))) + (sf8b * 0.819999993));
(sf7a += (sf7f * ((0.000319999992 * sf83) - (0.000239999994 * sf8c))));
(sf7b += (sf7f * ((0.0759999976 * sf83) - (0.0340000018 * sf85))));
(sf7c *= (1.0 - ((0.0799999982 * sf7f) * sf8c)));
}
float f_peli(in float2 sf8f, in float sf90)
{
float2 sf91 = floor(sf8f);
float2 sf92 = frac(sf8f);
float sf93 = {0.0};
{ for(int sf94 = {-1}; (sf94 < 2); (sf94++))
{
{ for(int sf95 = {-1}; (sf95 < 1); (sf95++))
{
float2 sf96 = vec2_ctor(float_ctor_int(sf94), float_ctor_int(sf95));
float2 sf97 = (sf91 + sf96);
if ((f_caso((sf97 + 3.0)) > sf90))
{
continue;
}
float2 sf98 = ((sf92 - sf96) - vec2_ctor(f_caso(sf97), (f_caso((sf97 + 17.0)) * 0.600000024)));
float sf99 = sf98.y;
bool s14ad = (sf99 < 0.0);
if ((!s14ad))
{
(s14ad = ((sf99 > 1.10000002) + false));
}
if (s14ad)
{
continue;
}
float sf9a = ((f_caso((sf97 + 31.0)) - 0.5) * 0.899999976);
(sf93 = (max(sf93, smoothstep((0.100000001 * (1.14999998 - sf99)), (0.0299999993 * (1.14999998 - sf99)), abs((sf98.x - ((sf9a * sf99) * sf99))))) + 0.0));
}
}
}
}
return sf93;
}
float f_segmento(in float2 sf9c, in float2 sf9d, in float2 sf9e)
{
float2 sf9f = (sf9c - sf9d);
float2 sfa0 = (sf9e - sf9d);
return length((sf9f - (sfa0 * clamp((dot(sf9f, sfa0) / dot(sfa0, sfa0)), 0.0, 1.0))));
}
float3 f_grana(in float2 sfa2)
{
float2 sfa3 = ((sfa2 * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sfa4 = ddx(sfa2);
float2 sfa5 = ddy(sfa2);
float2 sfa6 = abs(((frac(sfa3) * 2.0) - 1.0));
float3 sfa7 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sfa6.x)), (0.0199999996 + (0.129999995 * sfa6.y)), 0.0), (sfa4 * float2(1.44000006, 1.20000005)), (sfa5 * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sfa3 = ((sfa2 * float2(2.0999999, 11.0)) + 0.370000005));
(sfa6 = abs(((frac(sfa3) * 2.0) - 1.0)));
float3 sfa8 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sfa6.x)), (0.0199999996 + (0.129999995 * sfa6.y)), 1.0), (sfa4 * float2(3.79999995, 2.9000001)), (sfa5 * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sfa7, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sfa8, 0.550000012, 1.5), 0.419999987));
}
void f_stoffaBagno(inout float3 sfaa, in float sfab)
{
float3 sfac = _uvRest;
float sfad = (_uvUvp.x * 0.0500000007);
float4 sfaf = f_grezza(50.0);
float3 sfb0 = f_lin_float4(sfaf);
float3 sfb1 = f_lin_float4(f_grezza(51.0));
bool s14ae = (sfac.y > 1.33500004);
if ((!s14ae))
{
bool s14af = (sfac.z < 0.0);
if (s14af)
{
(s14af = (sfac.y > 1.26400006));
}
(s14ae = s14af);
}
bool sfb2 = s14ae;
if (sfb2)
{
(sfad = min(sfad, 0.00300000003));
}
float s14b0 = {0};
if ((sfac.y < 1.10000002))
{
(s14b0 = (atan_emu(sfac.x, sfac.z) * 0.150000006));
}
else
{
(s14b0 = (atan_emu(sfac.x, sfac.z) * 0.135000005));
}
float sfb3 = s14b0;
float sfb4 = (sfac.y + (0.00109999999 * sin(((sfac.x * 60.0) + 1.0))));
float sfb5 = (max((fwidth(sfb3) * exp2(_uuScarto)), (fwidth(sfb4) * exp2(_uuScarto))) * 1000.0);
float sfb6 = ((abs((frac((sfb4 / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sfb7 = max((fwidth(sfb4) * exp2(_uuScarto)), 0.000199999995);
float s14b1 = {0};
if (sfb2)
{
(s14b1 = 0.0);
}
else
{
(s14b1 = 1.0);
}
float sfb8 = ((smoothstep((-sfb7), sfb7, sfb6) * step(0.5, sfaf.w)) * s14b1);
(sfaa = lerp(sfb0, sfb1, sfb8));
float sfb9 = (1.0 - smoothstep(0.349999994, 1.10000002, sfb5));
float sfba = ((sin(((sfb3 * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sfbb = ((sin((((sfb4 * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sfb3 * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sfaa *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sfba)) + (0.0500000007 * sfbb)), sfb9));
(scf6 += (((sfba * 9.99999975e-05) + (sfbb * 3.9999999e-05)) * sfb9));
float sfbc = max((fwidth(sfad) * exp2(_uuScarto)), 0.000119999997);
float s14b2 = {0};
if (sfb2)
{
(s14b2 = 0.0);
}
else
{
(s14b2 = 1.0);
}
float sfbd = (smoothstep((0.00680000009 + sfbc), (0.00680000009 - sfbc), sfad) * s14b2);
(sfaa = lerp(sfaa, (sfb0 * 0.939999998), sfbd));
float s14b3 = {0};
if (sfb2)
{
(s14b3 = 0.0);
}
else
{
(s14b3 = 1.0);
}
(scf6 += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sfad)) * s14b3));
float sfbe = (1.0 - smoothstep(0.000199999995, 0.000699999975, (fwidth(sfad) * exp2(_uuScarto))));
float sfbf = (step(0.319999993, frac((((sfb3 + sfb4) * 1000.0) / 2.5999999))) * sfbe);
if ((!sfb2))
{
float sfc0 = smoothstep(0.000380000012, 0.000180000003, abs((sfad - 0.00520000001)));
float sfc1 = smoothstep(0.000380000012, 0.000180000003, abs((sfad - 0.00359999994)));
(sfaa = lerp(sfaa, min(float3(1.0, 1.0, 1.0), ((sfb0 * 1.25) + 0.0299999993)), ((max(sfc0, sfc1) * sfbf) * 0.800000012)));
(scf6 -= ((max(sfc0, sfc1) * 0.000159999996) * sfbe));
(sfaa *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sfad - 0.00700000022))))));
}
float s14b4 = {0};
if (sfb2)
{
(s14b4 = 0.0);
}
else
{
(s14b4 = 1.0);
}
float sfc2 = (((f_onde(vec2_ctor((sfb3 * 34.0), (sfb4 * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sfad)) * s14b4);
(scf6 += (sfc2 * 0.000699999975));
(sfaa *= (1.0 + (sfc2 * 0.100000001)));
float4 sfc3 = f_grezza(54.0);
(scf1 = lerp(0.620000005, 0.400000006, sfc3.x));
(sfaa *= (1.0 - (0.159999996 * sfc3.x)));
(scf3 = 1.0);
(scf0 = 1.0);
(scf4 = 0.119999997);
}
void f_pelleNuda(inout float3 sfc5, in float sfc6)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sfc5, sfc6);
return;
}
float4 sfc7 = f_grezza(54.0);
bool sfc8 = (sfc7.w > 0.5);
float3 sfc9 = _uvRest;
float sfca = abs(sfc9.x);
float sfcb = (1.0 - smoothstep(3.0, 7.0, sfc6));
float s14b5 = {0};
if ((sfc9.x < 0.0))
{
(s14b5 = -1.0);
}
else
{
(s14b5 = 1.0);
}
float sfcc = s14b5;
bool s14b6 = ((sfca - (max(0.0, (sfc9.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s14b6)
{
(s14b6 = (sfc9.y > 0.949999988));
}
bool sfcd = s14b6;
float3 sfce = (vec3_ctor(sfca, sfc9.y, sfc9.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sfcf = (vec3_ctor(sfca, sfc9.y, sfc9.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sfd0 = {0.720000029, -0.693000019, 0.0219999999};
float3 sfd1 = {0.633000016, -0.680000007, 0.370000005};
float sfd2 = min(0.28580001, dot(sfce, sfd0));
float sfd3 = max(0.0, dot(sfcf, sfd1));
float3 sfd4 = (sfce - (sfd0 * sfd2));
(sfcf -= (sfd1 * sfd3));
if ((dot(sfcf, sfcf) < dot(sfd4, sfd4)))
{
(sfd4 = sfcf);
(sfd2 = (0.28580001 + sfd3));
}
float sfd5 = atan_emu(dot(sfd4, float3(0.711000025, 0.703000009, 0.0)), sfd4.z);
float2 s14b7 = {0, 0};
if (sfcd)
{
(s14b7 = vec2_ctor((sfd5 * 0.0450000018), sfd2));
}
else
{
float2 s14b8 = {0, 0};
if ((sfc9.y < 0.800000012))
{
(s14b8 = vec2_ctor((atan_emu((sfca - 0.100000001), sfc9.z) * 0.0599999987), sfc9.y));
}
else
{
(s14b8 = vec2_ctor((atan_emu(sfc9.x, sfc9.z) * 0.159999996), sfc9.y));
}
(s14b7 = s14b8);
}
float2 sfd6 = s14b7;
float s14b9 = {0};
if (sfcd)
{
(s14b9 = smoothstep(0.547999978, 0.469999999, sfd2));
}
else
{
(s14b9 = 1.0);
}
float s14ba = {0};
bool s14bb = (sfc9.y > 1.39999998);
if (s14bb)
{
(s14bb = (!sfcd));
}
if (s14bb)
{
(s14ba = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sfc9.z)) * 0.340000004)) - sfc9.y)));
}
else
{
(s14ba = 1.0);
}
float sfd7 = (s14b9 * s14ba);
float sfd8 = f_onde(((sfc9.xy * 21.0) + (sfc9.z * 17.0)));
float sfd9 = f_onde(((sfd6 * 260.0) + 3.0));
float sfda = (f_onde(((sfc9.xy * 95.0) + (sfc9.z * 60.0))) - 0.5);
(sfc5 *= (1.0 + (sfda * float3(0.0500000007, 0.109999999, 0.109999999))));
(sfc5 *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sfd8));
(sfc5 *= (0.985000014 + (0.0299999993 * sfd9)));
float sfdb = {0.0};
if (sfcd)
{
float s15b8 = (((sfd2 - 0.287999988) + (0.0199999996 * (sfd8 - 0.5))) / 0.0260000005);
(sfdb = (((0.800000012 * exp((-(s15b8 * s15b8)))) * smoothstep(-0.200000003, -0.949999988, cos(sfd5))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sfd2))));
}
else
{
if ((sfc9.y < 0.800000012))
{
float s15b9 = ((sfc9.y - 0.5) / 0.0350000001);
(sfdb = (exp((-(s15b9 * s15b9))) * smoothstep(0.0, 0.0599999987, sfc9.z)));
}
else
{
float s15ba = ((sfc9.y - 1.44000006) / 0.0350000001);
(sfdb = (((0.550000012 * exp((-(s15ba * s15ba)))) * smoothstep(0.0, 0.0500000007, sfc9.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sfca)) * smoothstep(1.39999998, 1.46000004, sfc9.y))));
}
}
(sfc5 = lerp(sfc5, (sfc5 * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sfdb * sfd7), 0.0, 1.0) * 0.550000012)));
{
float sfdc = (smoothstep(0.170000002, 0.25, (sfca - (max(0.0, (sfc9.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sfc9.y));
float sfdd = lerp(sfc9.x, (sfcc * (sfca - 0.100000001)), smoothstep(0.879999995, 0.720000029, sfc9.y));
float sfde = smoothstep(0.349999994, 0.649999976, (abs(sfc9.z) / ((abs(sfc9.z) + (abs(sfdd) * 0.75)) + 9.99999975e-05)));
float sfdf = dot(sfd4, float3(0.711000025, 0.703000009, 0.0));
float sfe0 = smoothstep(0.349999994, 0.649999976, (abs(sfdf) / ((abs(sfdf) + abs(sfd4.z)) + 9.99999975e-05)));
float3 sfe1 = {1.0, 1.0, 1.0};
if ((sfdc < 0.995000005))
{
(sfe1 = lerp(f_grana(vec2_ctor(((sfc9.z * 1.01999998) + 3.0), sfc9.y)), f_grana(vec2_ctor(sfc9.x, sfc9.y)), sfde));
}
if ((sfdc > 0.00499999989))
{
(sfe1 = lerp(sfe1, lerp(f_grana(vec2_ctor((sfdf + 1.70000005), sfd2)), f_grana(vec2_ctor((sfd4.z + 0.600000024), sfd2)), sfe0), sfdc));
}
{
float3 sfe2 = cross(ddx(sfc9), ddy(sfc9));
float sfe3 = (smoothstep(0.620000005, 0.860000014, (abs(sfe2.y) / max(length(sfe2), 9.99999972e-10))) * step(1.36000001, sfc9.y));
if ((sfe3 > 0.00999999978))
{
(sfe1 = lerp(sfe1, f_grana(vec2_ctor((sfc9.x + 5.0), sfc9.z)), sfe3));
}
}
(sfc5 *= lerp(float3(1.0, 1.0, 1.0), sfe1, sfd7));
}
float s14bc = {0};
if ((_uvCav > -5.0))
{
(s14bc = _uvCav);
}
else
{
(s14bc = 0.0);
}
float sfe4 = (s14bc * sfd7);
(scf3 = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sfe4))));
(sfc5 = lerp(sfc5, (sfc5 * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sfe4) * 0.5)));
(scf1 = (0.560000002 + (0.0799999982 * sfd8)));
bool s14be = (!sfcd);
if (s14be)
{
(s14be = (sfc9.y > 0.949999988));
}
bool s14bd = s14be;
if (s14bd)
{
(s14bd = (sfc9.z > 0.0));
}
bool sfe5 = s14bd;
if (sfe5)
{
float2 sfe6 = vec2_ctor(sfc9.x, (sfc9.y - 1.06200004));
float sfe7 = length((sfe6 * float2(1.25, 0.800000012)));
float sfe8 = (smoothstep(0.00850000046, 0.00200000009, length(((sfe6 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, sfe7));
(scf6 -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, sfe7)));
(scf6 += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((sfe7 - 0.0104999999)))) * step(1.06200004, sfc9.y)));
(sfc5 *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (sfe8 * 0.800000012)));
(scf3 *= (1.0 - (0.449999988 * sfe8)));
}
bool s14bf = (sfe5 && sfc8);
if (s14bf)
{
(s14bf = (sfc7.y < 0.5));
}
if (s14bf)
{
float sfe9 = length(vec2_ctor((sfca - 0.0979999974), (sfc9.y - 1.29299998)));
float sfea = (sfe9 + (0.00159999996 * (f_onde((sfc9.xy * 900.0)) - 0.5)));
(sfc5 = lerp(sfc5, (sfc5 * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, sfea) * 0.800000012)));
(scf6 += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, sfe9)));
}
if ((sfcb > 0.00999999978))
{
float2 sfeb = (sfd6 * 1150.0);
float sfec = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(sfeb.x) * exp2(_uuScarto)), (fwidth(sfeb.y) * exp2(_uuScarto)))));
if ((sfec > 0.00999999978))
{
float2 sfed = floor(sfeb);
float2 sfee = ((frac(sfeb) - 0.5) - ((vec2_ctor(f_caso(sfed), f_caso((sfed + 5.0))) - 0.5) * 0.600000024));
float sfef = (smoothstep(0.360000014, 0.0500000007, length(sfee)) * (0.300000012 + (0.699999988 * f_caso((sfed + 11.0)))));
(scf6 -= ((sfef * 4.99999987e-05) * sfec));
(sfc5 *= (1.0 - ((0.100000001 * sfef) * sfec)));
(scf6 += (((f_onde((sfd6 * 1900.0)) - 0.5) * 5.99999985e-05) * sfec));
}
{
float2 sff0 = (sfd6 * 62.0);
float2 sff1 = floor(sff0);
float2 sff2 = ((frac(sff0) - 0.5) - ((vec2_ctor(f_caso((sff1 + 2.0)), f_caso((sff1 + 8.0))) - 0.5) * 0.699999988));
float sff3 = (step(0.930000007, f_caso((sff1 + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(sff2) * (1.20000005 + f_caso((sff1 + 4.0))))));
(sfc5 = lerp(sfc5, (sfc5 * float3(0.419999987, 0.300000012, 0.25999999)), (((sff3 * sfcb) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, ((fwidth(sff0.x) * exp2(_uuScarto)) * 4.0))))));
float2 sff4 = (sfd6 * 210.0);
float2 sff5 = floor(sff4);
float2 sff6 = ((frac(sff4) - 0.5) - ((vec2_ctor(f_caso((sff5 + 2.0)), f_caso((sff5 + 8.0))) - 0.5) * 0.600000024));
float s14c0 = {0};
bool s14c1 = sfcd;
if ((!s14c1))
{
(s14c1 = (sfc9.y > 1.29999995));
}
if (s14c1)
{
(s14c0 = 1.0);
}
else
{
(s14c0 = 0.200000003);
}
float sff7 = (((step(0.800000012, f_caso((sff5 + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(sff6))) * smoothstep(0.5, 0.75, f_onde(((sfc9.xy * 13.0) + 4.0)))) * s14c0);
(sfc5 = lerp(sfc5, (sfc5 * float3(0.779999971, 0.600000024, 0.519999981)), ((sff7 * sfcb) * 0.550000012)));
}
bool s14c2 = sfc8;
if (s14c2)
{
(s14c2 = (sfc7.z > 0.0199999996));
}
if (s14c2)
{
float sff8 = {0.0};
float2 sff9 = sfd6;
if (sfcd)
{
(sff8 = ((smoothstep(0.239999995, 0.360000014, sfd2) * (0.550000012 + (0.449999988 * cos((sfd5 - 0.800000012))))) * 0.800000012));
(sff9 = vec2_ctor((sfd6.x + (sfd6.y * 0.349999994)), sfd6.y));
}
else
{
if ((sfc9.y < 0.800000012))
{
(sff8 = (0.800000012 * smoothstep(0.800000012, 0.660000026, sfc9.y)));
(sff9 = vec2_ctor(((sfd6.x + (0.00999999978 * f_onde((sfc9.xy * 38.0)))) + ((sfd6.y * 0.219999999) * sfcc)), ((-sfd6.y) * 1.25)));
}
else
{
if ((sfc9.z > 0.0))
{
float s15bb = ((sfc9.y - 1.32500005) / 0.0500000007);
(sff8 = (((exp((-(s15bb * s15bb))) * smoothstep(0.135000005, 0.0299999993, sfca)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sfca)) * smoothstep(1.24000001, 1.14999998, sfc9.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sfca)) * smoothstep(1.05999994, 0.99000001, sfc9.y))));
(sff9 = vec2_ctor(((sfd6.x * 1.0) + ((sfcc * (sfc9.y - 1.33000004)) * 0.5)), (-sfc9.y)));
}
}
}
(sff8 *= sfc7.z);
float2 sffa = (sff9 * float2(560.0, 105.0));
float sffb = (1.0 - smoothstep(0.219999999, 0.649999976, (fwidth(sffa.x) * exp2(_uuScarto))));
float sffc = max(f_peli(sffa, (sff8 * 0.850000024)), f_peli(((sffa * 1.23000002) + 40.0), (sff8 * 0.600000024)));
float3 sffd = (f_tinta(5.0).xyz * 0.550000012);
float s14c3 = {0};
if ((sfc9.y < 0.800000012))
{
(s14c3 = 0.400000006);
}
else
{
(s14c3 = 0.519999981);
}
(sfc5 = lerp(sfc5, sffd, (((sffc * s14c3) * sffb) * sfcb)));
(sfc5 = lerp(sfc5, lerp(sffd, sfc5, 0.550000012), ((sff8 * 0.159999996) * smoothstep(1.39999998, 3.0, sfc6))));
(scf6 += ((sffc * 9.99999975e-05) * sffb));
(scf1 += ((0.100000001 * sffc) * sffb));
}
}
bool s14c5 = sfc8;
if (s14c5)
{
(s14c5 = (sfc7.y > 0.5));
}
bool s14c4 = s14c5;
if (s14c4)
{
(s14c4 = (!sfcd));
}
if (s14c4)
{
float sffe = {1.0};
float sfff = smoothstep(-0.0299999993, 0.0299999993, sfc9.z);
float2 s1000 = vec2_ctor(sfca, sfc9.y);
if ((sfc9.z > 0.0))
{
float s1001 = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sfca))) - sfc9.y), (sfc9.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sfca))) - (0.419999987 * max(0.0, (sfca - 0.109999999)))))), -1.0);
(sffe = lerp(max((1.22599995 - sfc9.y), (sfc9.y - 1.26199996)), s1001, ((sfff * 2.0) - 1.0)));
}
else
{
(sffe = max((1.22599995 - sfc9.y), (sfc9.y - 1.26199996)));
}
bool s14c6 = (sfc9.y > 1.25999999);
if (s14c6)
{
(s14c6 = (_uvCav < -5.0));
}
if (s14c6)
{
float2 s14c7 = {0, 0};
if ((sfc9.z > 0.0))
{
(s14c7 = float2(0.0979999974, 1.32500005));
}
else
{
(s14c7 = float2(0.100000001, 1.26199996));
}
(sffe = min(sffe, (f_segmento(s1000, s14c7, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(sfff = smoothstep(-0.075000003, 0.075000003, sfc9.z));
float s1002 = max(((sfc9.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sfca))), ((lerp(0.791000009, 0.799000025, sfff) + (lerp(0.620000005, 0.720000029, sfff) * max(0.0, (sfca - 0.0299999993)))) - sfc9.y));
(sffe = min(sffe, s1002));
if ((_uvCav > -5.0))
{
(sfc5 *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, sffe))));
(sffe += 0.00700000022);
}
float s1003 = max((fwidth(sffe) * exp2(_uuScarto)), 0.000250000012);
float s1004 = smoothstep(s1003, (-s1003), sffe);
float4 s1005 = f_grezza(50.0);
float3 s1006 = f_lin_float4(s1005);
float3 s1007 = f_lin_float4(f_grezza(51.0));
float3 s1008 = lerp(s1006, s1007, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sfc9.x + sfc9.y) * 138.0)) * 0.5)) * step(0.5, s1005.w)));
float s1009 = (1.0 - smoothstep(0.300000012, 1.20000005, ((fwidth(sfd6.x) * exp2(_uuScarto)) * 1000.0)));
float s100a = ((sin((sfd6.x * 5200.0)) * 0.5) + 0.5);
(s1008 *= (0.899999976 + ((0.100000001 * s100a) * s1009)));
float s100b = smoothstep(-0.00499999989, -0.00419999985, sffe);
float s100c = (smoothstep(0.000600000028, 0.000199999995, abs((sffe + 0.0046000001))) * step(0.300000012, frac(((sfd6.x + sfd6.y) * 330.0))));
(s1008 = lerp(s1008, (s1006 * 0.860000014), s100b));
(s1008 *= (1.0 - ((0.300000012 * s100c) * s1009)));
(sfc5 *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, sffe)) * (1.0 - s1004))));
(sfc5 = lerp(sfc5, s1008, s1004));
(scf1 = lerp(scf1, 0.550000012, s1004));
(scf6 = lerp(scf6, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, sffe)) + (0.00039999999 * s100b)) - ((0.000300000014 * s100c) * s1009)) + ((5.99999985e-05 * s100a) * s1009)), s1004));
}
bool s14c8 = sfc8;
if (s14c8)
{
(s14c8 = (sfc7.x > 0.0199999996));
}
if (s14c8)
{
(scf1 -= ((0.129999995 * sfc7.x) * smoothstep(0.349999994, 0.75, f_onde(((sfc9.xy * 34.0) + (sfc9.z * 23.0))))));
float2 s100d = (sfd6 * float2(170.0, 140.0));
float2 s100e = floor(s100d);
float2 s100f = ((frac(s100d) - 0.5) - ((vec2_ctor(f_caso((s100e + 6.0)), f_caso((s100e + 9.0))) - 0.5) * 0.5));
float s1010 = step(0.930000007, f_caso((s100e + 13.0)));
float s1011 = length((s100f * float2(1.14999998, 0.850000024)));
float s1012 = (0.100000001 + (0.200000003 * f_caso((s100e + 27.0))));
float s1013 = (((s1010 * smoothstep(s1012, (s1012 * 0.600000024), s1011)) * sfcb) * (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(s100d.x) * exp2(_uuScarto)))));
(scf1 = lerp(scf1, 0.140000001, s1013));
}
}
void f_elastico(inout float3 s1015)
{
float s1016 = _uvRest.y;
float s1017 = atan_emu(_uvRest.x, _uvRest.z);
float s1018 = max((fwidth(s1016) * exp2(_uuScarto)), ((fwidth(s1017) * exp2(_uuScarto)) * 0.150000006));
float s1019 = (1.0 - smoothstep(0.000600000028, 0.00219999999, s1018));
float s101a = smoothstep(0.952000022, 0.953499973, s1016);
float s101b = ((sin(((s1017 * 95.0) + (1.5 * sin((s1017 * 23.0))))) * 0.5) + 0.5);
(s1015 *= (1.0 - (((0.159999996 * s101a) * s101b) * s1019)));
(scf6 += (((s101a * s101b) * 0.000899999985) * s1019));
float s101c = max(smoothstep(0.000699999975, 0.000300000014, abs((s1016 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((s1016 - 0.967999995))));
(s101c = (max(s101c, smoothstep(0.000699999975, 0.000300000014, abs((s1016 - 0.633000016)))) * step(0.349999994, frac((s1017 * 62.0)))));
(s1015 = lerp(s1015, ((s1015 * 1.70000005) + 0.0599999987), ((s101c * s1019) * 0.600000024)));
(scf6 -= ((s101c * 0.000199999995) * s1019));
(s1015 *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((s1016 - 0.951499999)))) * s1019)));
if ((_uvRest.z > 0.0))
{
float s101d = _uvRest.x;
float s101e = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((s101d * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((s101d * 260.0)))))));
(s101e = min(s101e, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(s101e = min(s101e, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float s101f = max((fwidth(s101e) * exp2(_uuScarto)), 0.000199999995);
float s1020 = smoothstep((0.00209999993 + s101f), (0.00209999993 - s101f), s101e);
(s1015 *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, s101e)) * (1.0 - s1020))));
(s1015 = lerp(s1015, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((s1016 + s101d) * 2600.0))) * s1019))), s1020));
(scf6 = lerp(scf6, (0.00109999999 * sqrt(max(0.0, (1.0 - ((s101e * s101e) / 4.80000017e-06))))), s1020));
}
}
float f_dirndl(inout float3 s1022, in float3 s1023, in float3 s1024, in float s1025)
{
float3 s1026 = _uvRest;
float s1027 = abs(s1026.x);
float s1028 = (abs(atan_emu(s1026.x, (s1026.z + 0.00499999989))) / 1.57079995);
float s1029 = step(0.0, s1026.z);
float s102a = s1026.y;
float s102b = {0.0};
if ((s1026.z < 0.0))
{
(s1028 = (2.0 - s1028));
}
float s102c = max((fwidth(s102a) * exp2(_uuScarto)), max((fwidth(s1027) * exp2(_uuScarto)), 0.000199999995));
float s102d = (1.0 - smoothstep(0.00039999999, 0.00159999996, s102c));
float s15bc = (s1028 / 0.340000004);
float s102e = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s15bc * s15bc))))));
float s102f = (lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, s102a)) + (0.200000003 * smoothstep(1.14999998, 1.10000002, s102a)));
float s14c9 = {0};
if ((s102a > 1.01999998))
{
(s14c9 = max((s102a - s102e), (s1027 - s102f)));
}
else
{
(s14c9 = -1.0);
}
float s1030 = s14c9;
float s1031 = smoothstep((-s102c), s102c, s1030);
(s1022 = lerp(s1022, s1024, s1031));
float s1032 = smoothstep((0.00340000005 + s102c), (0.00340000005 - s102c), abs((s1030 + 0.00340000005)));
(s1022 = lerp(s1022, (s1023 * 0.920000017), s1032));
(s102b += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((s1030 + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, s1030)) * s1031)));
(s1022 *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, s1030)) * s1031) * (1.0 - s1032))));
float s1033 = (smoothstep(0.00449999981, 0.0, abs((s1030 - 0.0120000001))) * s1031);
(s102b += ((((s1033 * 0.00079999998) * (0.5 + (0.5 * sin((s1026.x * 900.0))))) * s102d) * step(s1027, (s102f - 0.0120000001))));
float s1034 = (((1.0 - s1031) * (1.0 - s1032)) * step(1.03600001, s102a));
if ((s1034 > 0.0))
{
float s1035 = (s1027 - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, s102a))));
(s102b -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(s1035))) * s1034));
(s1022 *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(s1035))) * s1034) * (0.400000006 + (0.600000024 * s102d)))));
bool s14ca = (s1029 > 0.5);
if (s14ca)
{
(s14ca = (s1027 < 0.0500000007));
}
if (s14ca)
{
float s1036 = smoothstep((0.0205000006 + s102c), (0.0205000006 - s102c), s1027);
(s1022 = lerp(s1022, (s1022 * 0.620000005), (s1036 * s1034)));
float s1037 = smoothstep((0.00240000011 + s102c), (0.00240000011 - s102c), abs((s1027 - 0.0225000009)));
(s1022 = lerp(s1022, (s1023 * 0.920000017), (s1037 * s1034)));
(s102b += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((s1027 - 0.0225000009)))) * s1034));
float s1038 = ((s102a - 1.05200005) / 0.0344999991);
float s103a = frac(s1038);
float s103b = (step(0.0, s1038) * step(s1038, 6.0));
if ((s103b > 0.5))
{
float s103c = abs((s1026.x - lerp(-0.0270000007, 0.0270000007, s103a)));
float s103d = abs((s1026.x - lerp(0.0270000007, -0.0270000007, s103a)));
float s103e = (min(s103c, s103d) * 0.819999993);
float s103f = (smoothstep((0.00170000002 + s102c), (0.00170000002 - s102c), s103e) * step(s1027, 0.0270000007));
float s14cb = {0};
if ((s103c < s103d))
{
(s14cb = s1026.x);
}
else
{
(s14cb = (-s1026.x));
}
float s1040 = (0.800000012 + ((0.280000001 * sin(((s1026.y + s14cb) * 3400.0))) * s102d));
(s1022 *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, s103e)) * (1.0 - s103f)) * step(s1027, 0.0280000009))));
(s1022 = lerp(s1022, (((s1023 * 1.25) * s1040) + 0.0199999996), s103f));
(s102b += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((s103e * s103e) / 2.90000003e-06))))) * s103f));
}
float s1041 = length(vec2_ctor((s1027 - 0.0274999999), ((s103a - step(0.5, s103a)) * 0.0344999991)));
float s1042 = (step(-0.300000012, s1038) * step(s1038, 6.30000019));
float s1043 = (smoothstep((0.00359999994 + s102c), (0.00359999994 - s102c), s1041) * s1042);
(s1022 = lerp(s1022, float3(0.620000005, 0.579999983, 0.5), s1043));
(s1022 = lerp(s1022, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + s102c), (0.00150000001 - s102c), s1041) * s1042)));
(s102b += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((s1041 - 0.00260000001)))) * s1042));
(scf1 = lerp(scf1, 0.349999994, s1043));
}
}
float s1044 = (s1028 - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - s102a) / 0.504999995), 0.0, 1.0)));
float s1045 = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - s102a) / 0.529999971), 0.0, 1.0), 0.720000029)));
float s1046 = max(((s1044 * 1.57079995) * s1045), (0.527999997 - s102a));
float s1047 = max((fwidth(s1046) * exp2(_uuScarto)), 0.000300000014);
bool s14cc = (s1029 > 0.5);
if (s14cc)
{
(s14cc = (s102a < 1.00999999));
}
if (s14cc)
{
float3 s1048 = s1022;
float s1049 = (1.0 - smoothstep((-s1047), s1047, s1046));
(s1022 = lerp((s1022 * (1.0 - (0.300000012 * (1.0 - smoothstep(0.0, 0.00999999978, s1046))))), s1023, s1049));
(s102b += (0.00120000006 * (1.0 - smoothstep(-0.00150000001, 0.00150000001, s1046))));
float s104a = (1.0 - smoothstep(0.000500000024, 0.00179999997, s1047));
(s1022 *= (1.0 - ((0.219999999 * (1.0 - smoothstep(0.0, 0.00120000006, abs((s1046 + 0.0109999999))))) * s104a)));
(s1022 = lerp(s1022, min(float3(1.0, 1.0, 1.0), ((s1022 * 1.5) + 0.0399999991)), ((((1.0 - smoothstep(0.00039999999, 0.000899999985, abs((s1046 + 0.0092000002)))) * step(0.400000006, frac(((s1026.x + s102a) * 210.0)))) * s104a) * 0.699999988)));
float s104b = ((s1049 * (1.0 - smoothstep(0.00100000005, (0.00499999989 + s1047), abs((s1046 + 0.00499999989))))) * (1.0 - smoothstep(0.00499999989, 0.0120000001, s1047)));
(s1022 *= (1.0 + (0.140000001 * s104b)));
(s102b += (0.000549999997 * s104b));
bool s14cd = (s102a > 0.540000021);
if (s14cd)
{
(s14cd = (s102a < 0.620000005));
}
if (s14cd)
{
float s104c = abs((s102a - 0.578000009));
float s104d = (1.0 - smoothstep(0.00120000006, 0.00449999981, s102c));
float s104e = (1.0 - smoothstep(0.00449999981, 0.0109999999, s102c));
float s104f = ((s1049 * smoothstep(0.0130000003, 0.0240000002, (-s1046))) * s104e);
float s1050 = (s104f * (1.0 - smoothstep((0.0130000003 - s102c), (0.0130000003 + s102c), s104c)));
float s1051 = (1.0 - smoothstep(0.000449999992, (0.00115000003 + s102c), abs((s104c - 0.0109999999))));
float s1052 = (abs((frac(((s1026.x / 0.0280000009) + 0.5)) - 0.5)) * 0.0280000009);
float s1053 = ((s1052 * 0.639999986) + s104c);
float s1054 = (1.0 - smoothstep(0.000479999988, (0.00135000004 + s102c), abs((s1053 - 0.00760000013))));
float s1055 = (1.0 - smoothstep(0.00100000005, (0.00200000009 + s102c), s1053));
float s1056 = ((s1050 * s104d) * max(s1051, max(s1054, s1055)));
(s1022 *= (1.0 - (0.180000007 * s1050)));
(s1022 = lerp(s1022, s1024, (0.639999986 * s1056)));
float s1057 = (s1050 * (1.0 - s104d));
float s1058 = (s1057 * (1.0 - smoothstep((0.00499999989 - s102c), (0.00499999989 + s102c), s104c)));
(s1022 = lerp(s1022, s1048, (0.340000004 * s1057)));
(s1022 = lerp(s1022, s1024, (0.400000006 * s1058)));
(s102b += ((0.000319999992 * s1050) + (0.000479999988 * s1056)));
}
float s1059 = (smoothstep(0.944999993, 1.0, s102a) * s1049);
(s102b += ((s1059 * 0.00159999996) * sin(((s1026.x * 420.0) + (2.0 * sin((s1026.x * 90.0)))))));
(s1022 *= (1.0 - (((0.119999997 * s1059) * (0.5 + (0.5 * sin(((s1026.x * 420.0) + (2.0 * sin((s1026.x * 90.0)))))))) * s102d)));
}
float s105a = (abs((s102a - 1.01800001)) - 0.0185000002);
float s14ce = {0};
if ((s1027 < 0.200000003))
{
(s14ce = smoothstep(s102c, (-s102c), s105a));
}
else
{
(s14ce = 0.0);
}
float s105b = s14ce;
(s1022 *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, s105a)) * step(0.0, s105a)) * step(s1027, 0.200000003))));
(s1022 = lerp(s1022, (s1023 * 0.899999976), s105b));
(s102b += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, s105a)) * step(s1027, 0.200000003)));
(s1022 = lerp(s1022, min(float3(1.0, 1.0, 1.0), ((s1023 * 1.35000002) + 0.0299999993)), ((((s105b * smoothstep(0.000899999985, 0.00039999999, abs((s105a + 0.00350000011)))) * step(0.400000006, frac((atan_emu(s1026.x, s1026.z) * 32.0)))) * s102d) * 0.699999988)));
return (s102b * s1025);
}
float f_cappuccio(inout float3 s105d, in float s105e, in bool s105f, in float s1060)
{
float s1061 = ((_uvUvp.x - 0.200000003) / 0.519999981);
float s1062 = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float s1063 = (s1061 * 660.0);
float s1064 = (s1062 * 275.0);
float s1065 = {0.0};
float s1066 = (abs((abs((s1061 - 0.5)) - lerp(0.155000001, 0.100000001, s1062))) * 660.0);
float s1067 = step(0.419999987, frac((s1064 * 0.300000012)));
float s1068 = step(0.419999987, frac((s1063 * 0.300000012)));
float s1069 = max((fwidth(s1063) * exp2(_uuScarto)), (fwidth(s1064) * exp2(_uuScarto)));
float s106a = (s1060 * (1.0 - smoothstep(0.5, 1.60000002, s1069)));
float s106b = exp((((-s1066) * s1066) / 1.60000002));
float s15bd = ((s1066 - 3.20000005) / 2.4000001);
float s106c = exp((-(s15bd * s15bd)));
float s106d = (smoothstep(0.75, 0.300000012, abs((s1066 - 4.19999981))) * s1067);
(s1065 += (((-0.00109999999 * s106b) + (0.000500000024 * s106c)) + ((0.000349999988 * s106d) * s106a)));
(s105d *= (1.0 - ((0.379999995 * s106b) * s1060)));
(s105d = lerp(s105d, ((s105d * 1.5) + 0.0199999996), ((s106d * s106a) * 0.75)));
float s106e = (s1064 - 21.0);
float s106f = exp((((-s106e) * s106e) / 1.5));
float s1070 = (smoothstep(0.75, 0.300000012, abs((s106e - 3.0))) * s1068);
float s15be = ((s1064 - 9.0) / 5.0);
float s1071 = exp((-(s15be * s15be)));
(s1065 += (((-0.000899999985 * s106f) + ((0.000899999985 * s1071) * (0.850000024 + (0.150000006 * sin(((s1063 * 0.550000012) + (3.0 * f_onde(vec2_ctor((s1063 * 0.0399999991), 3.0))))))))) + ((0.000349999988 * s1070) * s106a)));
(s105d *= (1.0 - ((0.340000004 * s106f) * s1060)));
(s105d = lerp(s105d, ((s105d * 1.5) + 0.0199999996), ((s1070 * s106a) * 0.75)));
float s1072 = (f_onde(vec2_ctor((s1064 * 0.0850000009), ((s1066 * 0.0199999996) + 7.0))) - 0.5);
float s1073 = (f_onde(vec2_ctor((s1063 * 0.0949999988), (s1064 * 0.0199999996))) - 0.5);
(s1065 += (((0.00159999996 * s1072) * exp(((-s1066) / 11.0))) + ((0.00139999995 * s1073) * exp(((-abs(s106e)) / 9.0)))));
if ((s105e > 0.5))
{
float2 s1074 = (vec2_ctor(s1063, s1064) * 0.550000012);
(s105d *= (1.0 - (((0.100000001 * s106a) * sin((s1074.x * 6.28299999))) * sin((s1074.y * 6.28299999)))));
float2 s1075 = (abs(vec2_ctor((s1063 - 330.0), (s1064 - 236.0))) - float2(15.0, 8.0));
float s1076 = smoothstep(0.600000024, -0.600000024, max(s1075.x, s1075.y));
(s105d = lerp(s105d, float3(0.0350000001, 0.0350000001, 0.0350000001), s1076));
(s105d = lerp(s105d, float3(0.550000012, 0.550000012, 0.550000012), ((((s1076 * s106a) * step(0.5, f_onde(vec2_ctor((s1063 * 0.899999976), (floor((s1064 * 0.280000001)) * 9.0))))) * step(abs((s1064 - 236.0)), 4.5)) * step(abs((s1063 - 330.0)), 11.0))));
}
return (s1065 * s1060);
}
float3 f_testaModello_float4(in float3 s107c, inout float4 s107d)
{
float s107e = step(0.899999976, s107d.y);
float s107f = step(0.449999988, s107d.w);
float s1080 = step(0.100000001, (s107d.w - (0.5 * s107f)));
float s14cf = {0};
if ((s107e > 0.5))
{
(s14cf = 1.24000001);
}
else
{
(s14cf = (1.0 + (0.25 * s107d.y)));
}
float s1081 = s14cf;
(s107d.y = s107e);
(s107d.w = s107f);
(s107c.z -= (0.0299999993 * s1080));
(s107c.y = (1.54999995 + (((s107c.y + (0.0500000007 * s107e)) - 1.54999995) / s1081)));
(s107c.xz /= s1081);
(s107c.y = (1.65999997 + ((s107c.y - 1.65999997) / (1.0 - (0.0350000001 * s107d.x)))));
(s107c.x /= (1.0 - (0.0450000018 * s107d.x)));
return s107c;
}
float f_attaccatura(in float s1083, in float s1084)
{
if ((s1083 < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((s1083 * 0.100000001)))) + ((s1084 * 0.0299999993) * smoothstep(10.0, 34.0, s1083))) - ((0.0240000002 * smoothstep(32.0, 50.0, s1083)) * (1.0 - (s1084 * 0.5))));
}
if ((s1083 < 65.0))
{
return lerp((1.72809994 + (s1084 * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, s1083));
}
if ((s1083 < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, s1083));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, s1083));
}
float f_roughnessToMip(const float s1089)
{
float s108a = clamp(s1089, 0.0, 1.0);
return ((5.0 * s108a) * (2.0 - s108a));
}
float3 f_getIBLIrradiance(const float3 s108c)
{
float3 s108d = f_transformNormalByInverseViewMatrix(s108c, _uviewMatrix);
float4 s108e = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s108d), 5.0);
return ((3.14159274 * s108e.xyz) * _uenvMapIntensity);
}
float3 f_getIBLRadiance(const float3 s1090, const float3 s1091, const float s1092)
{
float3 s1093 = reflect((-s1090), s1091);
(s1093 = normalize(lerp(s1093, s1091, f_pow4(s1092))));
(s1093 = f_transformDirectionByInverseViewMatrix(s1093, _uviewMatrix));
float4 s1094 = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s1093), f_roughnessToMip(s1092));
return (s1094.xyz * _uenvMapIntensity);
}
float3 f_cieloVerso(in float3 s10b5)
{
float s10b6 = (dot(s10b5.xz, _uuSoleA) / max(length(s10b5.xz), 9.99999975e-05));
float3 s10b7 = gl_texture2DLod(_uuCieloT, vec2_ctor(((sqrt(max(0.0, (0.5 - (0.5 * s10b6)))) * 0.96875) + 0.015625), ((sqrt(max(s10b5.y, 0.0)) * 0.96875) + 0.015625)), 0.0).xyz;
float s10b8 = smoothstep(0.0399999991, 0.550000012, s10b5.y);
return (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(dot(s10b7, float3(0.212599993, 0.715200007, 0.0722000003))), s10b7, (1.0 + (0.620000005 * s10b8)))) * (1.0 + (0.239999995 * s10b8)));
}
float f_nubeSopra(in float2 s10bf)
{
float2 s10c0 = ((s10bf + _uuNubiDove.xy) * _uuNubiDove.w);
float s10c1 = gl_texture2DLod(_uuNubi, s10c0, 1.5).x;
float s14d0 = {0};
if ((_uuFine > 1.5))
{
(s14d0 = gl_texture2DLod(_uuNubi, ((mul(transpose(float2x2(0.370000005, 0.930000007, -0.930000007, 0.370000005)), s10c0) * 0.430000007) + 0.370000005), 1.0).y);
}
else
{
(s14d0 = s10c1);
}
return ((s10c1 * 0.680000007) + (s14d0 * 0.319999993));
}
float3 f_aria_(in float3 s10c3)
{
float s10c4 = length(_uvFoschiaDir);
bool s14d2 = (_uuPiani.x > 0.00999999978);
if (s14d2)
{
(s14d2 = (s10c4 > _uuPiani.y));
}
bool s14d1 = s14d2;
if (s14d1)
{
(s14d1 = (s10c4 < 240.0));
}
if (s14d1)
{
(s10c3 = lerp(s10c3, (((_uuCubo[2] * 0.620000005) + (_uuRimbalzo * 0.379999995)) * 0.318300009), (((_uuPiani.x * _uuPiani.w) * (1.0 - exp(((_uuPiani.y - s10c4) * _uuPiani.z)))) * (1.0 - smoothstep(90.0, 240.0, s10c4)))));
}
if (((s10c4 * ((_uuRay.z + _uuAria.x) + (_uuAria.y * 3.0))) < 0.00400000019))
{
return s10c3;
}
float3 s10c5 = (_uvFoschiaDir / max(s10c4, 0.00100000005));
float s10c6 = (_uvFoschiaDir.y / _uuAria.z);
float s10c7 = exp(((-max((_ucameraPosition.y - _uuAria.w), (-_uuAria.z))) / _uuAria.z));
float s14d3 = {0};
if ((abs(s10c6) < 0.00100000005))
{
(s14d3 = s10c7);
}
else
{
(s14d3 = ((s10c7 * (1.0 - exp((-clamp(s10c6, -30.0, 30.0))))) / s10c6));
}
float s10c8 = s14d3;
float s10c9 = (_uuAria.x + (_uuAria.y * min(s10c8, 3.0)));
float3 s10ca = exp(((-s10c4) * (_uuRay + s10c9)));
float3 s10cb = f_cieloVerso(vec3_ctor(s10c5.x, max(s10c5.y, 0.0350000001), s10c5.z));
(s10cb = lerp(s10cb, (dot(s10cb, float3(0.212599993, 0.715200007, 0.0722000003)) * float3(0.985000014, 1.0, 1.02499998)), min(0.850000024, (s10c9 * 700.0))));
return ((s10c3 * s10ca) + (s10cb * (1.0 - s10ca)));
}
float f_ombraGrande(in float3 s10cd)
{
float s10ce = {1.0};
float2 s10cf = ((s10cd.xz - _uuMontiDove.x) / _uuMontiDove.y);
bool s14d4 = (_uuMontiDove.z > 0.0);
if (s14d4)
{
(s14d4 = (max(abs((s10cf.x - 0.5)), abs((s10cf.y - 0.5))) < 0.497999996));
}
if (s14d4)
{
float s10d0 = (gl_texture2DLod(_uuMonti, s10cf, 0.0).x - s10cd.y);
(s10ce -= (_uuMontiDove.z * smoothstep(_uuMontiDove.w, (_uuMontiDove.w * 4.19999981), s10d0)));
}
if ((_uuNubiQ.z > 0.0))
{
float2 s10d1 = (s10cd.xz + ((_uuSoleV.xz / max(_uuSoleV.y, 0.119999997)) * (_uuNubiDove.z - s10cd.y)));
(s10ce *= (1.0 - (_uuNubiQ.z * smoothstep(_uuNubiQ.x, _uuNubiQ.y, f_nubeSopra(s10d1)))));
}
return s10ce;
}
float3 f_luceCielo(in float3 s10d3, in float s10d4)
{
float3 s10d5 = (s10d3 * s10d3);
float3 s14d5 = {0, 0, 0};
if ((s10d3.x > 0.0))
{
(s14d5 = _uuCubo[0]);
}
else
{
(s14d5 = _uuCubo[1]);
}
float3 s14d6 = {0, 0, 0};
if ((s10d3.y > 0.0))
{
(s14d6 = _uuCubo[2]);
}
else
{
(s14d6 = _uuCubo[3]);
}
float3 s14d7 = {0, 0, 0};
if ((s10d3.z > 0.0))
{
(s14d7 = _uuCubo[4]);
}
else
{
(s14d7 = _uuCubo[5]);
}
float3 s10d6 = (((s10d5.x * s14d5) + (s10d5.y * s14d6)) + (s10d5.z * s14d7));
return (s10d6 + ((_uuRimbalzo * (0.5 - (0.5 * s10d3.y))) * (0.300000012 + (0.699999988 * s10d4))));
}
float3 f_luceCase(in float3 s10d8, in float3 s10d9)
{
float3 s10da = {0.0, 0.0, 0.0};
{ for(int s10db = {0}; (s10db < 4); (s10db++))
{
float3 s10dc = (_uuCase[int_ctor(clamp(float_ctor_int(s10db), 0.0, 3.0))].xyz - s10d8);
float s10dd = dot(s10dc, s10dc);
float s10de = max(_uuCase[int_ctor(clamp(float_ctor_int(s10db), 0.0, 3.0))].w, 0.00999999978);
float s10df = (s10dd / (s10de * s10de));
(s10da += (((float3(1.0, 0.600000024, 0.25999999) * (0.349999994 + (0.649999976 * max(0.0, (dot(s10d9, s10dc) / sqrt((s10dd + 1.0))))))) * step(0.0199999996, _uuCase[int_ctor(clamp(float_ctor_int(s10db), 0.0, 3.0))].w)) / (1.0 + (s10df * (1.0 + (s10df * (0.400000006 + s10df)))))));
}
}
return s10da;
}
float3 f_luceLumi(in float3 s10e1, in float3 s10e2)
{
float3 s10e3 = {0.0, 0.0, 0.0};
{ for(int s10e4 = {0}; (s10e4 < 8); (s10e4++))
{
float4 s10e5 = _uuLumi[int_ctor(clamp(float_ctor_int(s10e4), 0.0, 7.0))];
if ((s10e5.w <= 0.0))
{
break;
}
float3 s10e6 = (s10e5.xyz - s10e1);
float s10e7 = dot(s10e6, s10e6);
float s10e8 = (s10e7 / (s10e5.w * s10e5.w));
if ((s10e8 > 30.0))
{
continue;
}
float4 s10e9 = _uuLumiC[int_ctor(clamp(float_ctor_int(s10e4), 0.0, 7.0))];
(s10e6 /= sqrt((s10e7 + 0.00400000019)));
float s10ea = (1.0 - (s10e8 / 30.0));
(s10e3 += (s10e9.xyz * (((((0.100000001 + (0.899999976 * max(0.0, dot(s10e2, s10e6)))) * lerp(1.0, smoothstep(-0.0500000007, 0.449999988, s10e6.y), s10e9.w)) * s10ea) * s10ea) / (1.0 + (s10e8 * (1.0 + (s10e8 * 0.349999994)))))));
}
}
return s10e3;
}
void f_insieme_(inout float3 s10ed, inout float s10ee, inout float s10ef, inout float3 s10f0)
{
float3 s10f1 = (_ucameraPosition + _uvFoschiaDir);
(s10af = f_ombraGrande(s10f1));
if (((_uuMateria.x + _uuMateria.y) <= 0.0))
{
return;
}
float3 s10f2 = normalize(mul(s10f0, transpose(mat3_ctor(_uviewMatrix))));
float s10f3 = (1.0 - smoothstep(60.0, 140.0, _uvFogDepth));
if ((_uuMateria.x > 0.0))
{
float s10f4 = _uuMateria.x;
float s10f5 = max(s10ed.x, max(s10ed.y, s10ed.z));
float s10f6 = min(s10ed.x, min(s10ed.y, s10ed.z));
float s10f7 = ((s10f5 - s10f6) / max(s10f5, 0.00100000005));
float s10f8 = dot(s10ed, float3(0.212599993, 0.715200007, 0.0722000003));
float3 s10f9 = lerp(s10ed, vec3_ctor(s10f8), (0.0299999993 + ((0.109999999 * smoothstep(0.620000005, 1.0, s10f7)) * smoothstep(0.0500000007, 0.400000006, s10f5))));
(s10f9 = ((min(s10f9, float3(1.0, 1.0, 1.0)) * 0.860000014) + 0.0140000004));
bool s14d8 = (s10f3 > 0.0);
if (s14d8)
{
(s14d8 = (_uuFine > 0.5));
}
if (s14d8)
{
float2 s14d9 = {0, 0};
if ((abs(s10f2.y) > 0.699999988))
{
(s14d9 = s10f1.xz);
}
else
{
float s14da = {0};
if ((abs(s10f2.x) > abs(s10f2.z)))
{
(s14da = s10f1.z);
}
else
{
(s14da = s10f1.x);
}
(s14d9 = vec2_ctor(s14da, s10f1.y));
}
float2 s10fa = s14d9;
float4 s10fb = f_texture2D(_uuPolvere, (s10fa * 0.370000005));
float4 s10fc = f_texture2D(_uuPolvere, ((s10fa * float2(1.89999998, 0.159999996)) + 0.310000002));
float s10fd = (1.0 - smoothstep(0.300000012, 0.600000024, abs(s10f2.y)));
(s10f9 *= (1.0 + (s10f3 * ((((s10fb.x - 0.5) * 0.100000001) + ((s10fb.z - 0.5) * 0.0700000003)) - ((s10fd * smoothstep(0.560000002, 0.800000012, s10fc.y)) * 0.0199999996)))));
(s10ee = clamp((s10ee + (((s10f3 * (s10fb.w - 0.5)) * 0.159999996) * step(0.119999997, s10ee))), 0.0399999991, 1.0));
}
(s10ed = lerp(s10ed, s10f9, s10f4));
bool s14db = (s10ef < 0.5);
if (s14db)
{
(s14db = (s10ee > 0.119999997));
}
if (s14db)
{
(s10ee = lerp(s10ee, max(s10ee, 0.340000004), s10f4));
}
}
float s10fe = {0.0};
float s10ff = {0.0};
float s1100 = {0.0};
float2 s1101 = {0.0, 0.0};
if ((s10ff > 0.0))
{
(s10ed *= (1.0 - (0.239999995 * s10ff)));
(s10ee *= (1.0 - (0.300000012 * s10ff)));
(s10f0 = normalize(lerp(s10f0, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s10f2 + (vec3_ctor(s1101.x, 0.0, s1101.y) * 1.60000002))), 0.0)).xyz, 0.800000012)));
}
float s1102 = (_uuFresca.x * abs(_uuMateria.z));
float3 s1103 = s10f1;
bool s14dc = (s1102 > 0.00400000019);
if (s14dc)
{
(s14dc = (s10f2.y > -0.349999994));
}
if (s14dc)
{
float4 s1104 = f_texture2D(_uuPolvere, ((s1103.xz * 0.829999983) + (s1103.y * float2(0.639999986, -0.610000014))));
float4 s1105 = f_texture2D(_uuPolvere, ((s1103.xz * 4.69999981) + (s1103.y * float2(3.70000005, -3.5))));
float s1106 = ((((s10f2.y + ((0.300000012 * max(0.0, dot(s10f2.xz, float2(-0.800000012, 0.600000024)))) * (1.0 - max(0.0, s10f2.y)))) + ((s1104.y - 0.5) * 0.340000004)) + ((s1105.x - 0.5) * 0.300000012)) + ((s1105.z - 0.5) * 0.159999996));
float s1107 = lerp(1.24000001, 0.439999998, sqrt(s1102));
float s1108 = {0.0700000003};
if ((_uuSpoglie[0].w > 0.0))
{
float s1109 = {0.0};
{ for(int s110a = {0}; (s110a < 6); (s110a++))
{
if ((_uuSpoglie[int_ctor(clamp(float_ctor_int(s110a), 0.0, 5.0))].w > 0.0))
{
(s1109 = max(s1109, (((1.0 - smoothstep(0.600000024, 1.0, (((length((s10f1.xz - _uuSpoglie[int_ctor(clamp(float_ctor_int(s110a), 0.0, 5.0))].xz)) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s110a), 0.0, 5.0))].w) + ((s1104.z - 0.5) * 0.5)) + ((s1105.y - 0.5) * 0.25)))) * smoothstep(0.100000001, 0.219999999, (s10f1.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s110a), 0.0, 5.0))].y))) * (1.0 - smoothstep(2.0, 2.79999995, ((s10f1.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s110a), 0.0, 5.0))].y) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s110a), 0.0, 5.0))].w))))));
}
}
}
(s1107 += (s1109 * 0.850000024));
}
float s110b = smoothstep((s1107 - s1108), (s1107 + s1108), s1106);
bool s14dd = (s110b > 0.0);
if (s14dd)
{
(s14dd = (_uuSuoloDove.w != 0.0));
}
if (s14dd)
{
float2 s110c = ((s10f1.xz - _uuSuoloDove.xy) / abs(_uuSuoloDove.w));
if ((max(abs(s110c.x), abs(s110c.y)) < 0.49000001))
{
float4 s110d = gl_texture2DLod(_uuSuolo, vec2_ctor(((s110c.x * 0.5) + 0.75), (s110c.y + 0.5)), 0.0);
(s110b *= (1.0 - (s110d.w * smoothstep(0.349999994, 0.899999976, ((s110d.x + _uuSuoloDove.z) - s10f1.y)))));
}
}
if ((s10ff > 0.0))
{
(s110b *= (1.0 - (smoothstep(0.180000007, 0.620000005, (s10ff + ((s1105.y - 0.5) * 0.349999994))) * (0.980000019 - ((0.159999996 * s1102) * s1105.w)))));
}
if ((_uuMateria.z < 0.0))
{
(s10eb = s110b);
return;
}
(s10ed = lerp(s10ed, (float3(0.800000012, 0.829999983, 0.879999995) * (0.930000007 + (0.140000001 * s1105.y))), (s110b * 0.970000029)));
(s10eb = (-s110b));
(s10fe = s110b);
(s10ee = lerp(s10ee, 0.930000007, s110b));
(s10ef *= (1.0 - s110b));
(s10f0 = normalize(lerp(s10f0, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s10f2 + vec3_ctor(((s1105.x - 0.5) + (s1101.x * 2.20000005)), 0.899999976, ((s1105.z - 0.5) + (s1101.y * 2.20000005))))), 0.0)).xyz, (s110b * 0.550000012))));
}
bool s14de = (s1100 > 0.00999999978);
if (s14de)
{
(s14de = (_uuMateria.z >= 0.0));
}
if (s14de)
{
float4 s110e = f_texture2D(_uuPolvere, (s10f1.xz * 5.30000019));
float s110f = (smoothstep(0.300000012, 0.600000024, (s1100 + ((s110e.y - 0.5) * 0.699999988))) * 0.899999976);
(s10ed = lerp((s10ed * (1.0 - (0.200000003 * s1100))), float3(0.779999971, 0.810000002, 0.860000014), s110f));
(s10ee = lerp(s10ee, 0.899999976, s110f));
}
bool s14df = (_uuMateria.y > 0.0);
if (s14df)
{
(s14df = (_uuSuoloDove.w > 0.0));
}
if (s14df)
{
float2 s1110 = ((s10f1.xz - _uuSuoloDove.xy) / _uuSuoloDove.w);
float s1111 = (1.0 - smoothstep(0.419999987, 0.49000001, max(abs(s1110.x), abs(s1110.y))));
if ((s1111 > 0.0))
{
float4 s1112 = gl_texture2DLod(_uuSuolo, vec2_ctor(((s1110.x * 0.5) + 0.25), (s1110.y + 0.5)), 0.0);
float s1113 = ((s10f1.y - _uuSuoloDove.z) - s1112.x);
bool s14e0 = (s1113 < 2.20000005);
if (s14e0)
{
(s14e0 = (s1113 > -3.0));
}
if (s14e0)
{
float3 s1114 = normalize(vec3_ctor(s1112.y, 1.0, s1112.z));
float s1115 = smoothstep(0.699999988, 0.899999976, abs(s10f2.y));
float2 s14e1 = {0, 0};
if ((s1115 > 0.5))
{
(s14e1 = (s10f1.xz * 0.600000024));
}
else
{
(s14e1 = vec2_ctor((s10f1.x + s10f1.z), ((s10f1.y * 1.70000005) + (s10f1.x * 0.400000006))));
}
float2 s1116 = s14e1;
float4 s1117 = f_texture2D(_uuPolvere, (s1116 * 0.430000007));
float4 s1118 = f_texture2D(_uuPolvere, (s1116 * 2.70000005));
float s1119 = max(0.0, dot(s10f2.xz, float2(-0.800000012, 0.600000024)));
float s111a = ((((0.0350000001 + ((0.150000006 * s1117.x) * s1117.x)) + ((0.200000003 * s1119) * s1117.z)) * (1.0 + (0.600000024 * (s1118.y - 0.5)))) * (1.0 - (0.720000029 * s1115)));
float s111b = ((((1.0 - s10ff) * s1111) * _uuMateria.y) * (1.0 - smoothstep((s111a * lerp(0.300000012, 0.720000029, s1115)), (s111a * lerp(1.25, 1.12, s1115)), (s1113 + ((s1118.x - 0.5) * lerp(0.100000001, 0.0599999987, s1115))))));
float s111c = (((((s1111 * _uuMateria.y) * (1.0 - s1115)) * smoothstep(0.660000026, 0.800000012, (s1118.z + (0.119999997 * s1119)))) * (1.0 - smoothstep(s111a, (s111a + 0.200000003), s1113))) * 0.600000024);
float s111d = (((s1111 * _uuMateria.y) * (1.0 - smoothstep(s111a, ((s111a + 0.300000012) + (0.300000012 * s1117.y)), s1113))) * 0.219999999);
(s10ae = (1.0 - (((s1111 * 0.419999987) * exp(((-max(s1113, 0.0)) / 0.319999993))) * (1.0 - (0.5 * max(0.0, s10f2.y))))));
float s111e = ((smoothstep(0.400000006, 0.550000012, min(s10ed.x, min(s10ed.y, s10ed.z))) * smoothstep(0.660000026, 0.839999974, (s10ed.x / max(s10ed.z, 0.00999999978)))) * (1.0 - smoothstep(0.985000014, 1.0, (s10ed.x / max(s10ed.z, 0.00999999978)))));
(s111b = (max(s111b, s111c) * (1.0 - s111e)));
(s111d *= (1.0 - s111e));
(s10ed *= (1.0 - s111d));
(s10ed = lerp(s10ed, lerp(float3(0.800000012, 0.810000002, 0.829999983), float3(0.800000012, 0.829999983, 0.879999995), s1115), s111b));
(s10ee = lerp(s10ee, 0.920000017, s111b));
(s10ef *= (1.0 - s111b));
float s111f = ((smoothstep(0.5, 0.660000026, min(s10ed.x, min(s10ed.y, s10ed.z))) * smoothstep(0.119999997, 0.300000012, ((s10ed.x / max(s10ed.z, 0.00999999978)) - 0.620000005))) * smoothstep(-0.100000001, 0.400000006, s10f2.y));
float s1120 = max((s111b * (0.349999994 + (0.5 * (1.0 - smoothstep(0.0, 0.100000001, s1113))))), ((s1111 * _uuMateria.y) * max((s111f * (1.0 - smoothstep(0.0299999993, 0.550000012, s1113))), ((s111e * 0.949999988) * (1.0 - smoothstep(0.0, 0.419999987, s1113))))));
(s10f0 = normalize(lerp(s10f0, mul(transpose(_uviewMatrix), vec4_ctor(s1114, 0.0)).xyz, s1120)));
(s10ed = lerp(s10ed, float3(0.762000024, 0.787999988, 0.833999991), max(0.0, (s1120 - s111b))));
(s10ae = lerp(s10ae, lerp(0.800000012, 1.0, s1115), max(s1120, (s10fe * step(0.300000012, s10f2.y)))));
}
}
}
}
float3 f_getAmbientLightIrradiance(const float3 s1125)
{
float3 s1126 = s1125;
return s1126;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 s1133, inout _sIncidentLight_0 s1134)
{
(s1134._ucolor = s1133._ucolor);
(s1134._udirection = s1133._udirection);
(s1134._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 s1138, const float3 s1139)
{
float s113a = dot(s1139, s1138._udirection);
float s113b = ((0.5 * s113a) + 0.5);
float3 s113c = lerp(s1138._ugroundColor, s1138._uskyColor, s113b);
return s113c;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 s113e, const float3 s113f, const float s1140)
{
float s1141 = f_pow2(s1140);
float s1142 = ((2.0 * s1141) / (1.0 + s1141));
float s1143 = dot(s113f, s113e._udirection);
float s1144 = (0.5 * length(vec2_ctor(ddx(s1143), ddy(s1143))));
float s1145 = (f_pow2(s1142) * (1.0 - f_pow2(s1143)));
float s1146 = sqrt((f_pow2((s1143 + s1144)) + s1145));
float s1147 = sqrt((f_pow2((s1143 - s1144)) + s1145));
float s1148 = clamp(((s1143 / max((s1146 + s1147), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(s113e._ugroundColor, s113e._uskyColor, s1148) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 s114a, const float3 s114b, const float s114c)
{
float3 s114d = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 s114e = normalize(lerp(s114a, s114b, f_pow4(s114c)));
(s114d += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], s114e, s114c));
return s114d;
}
float f_V_GGX_SmithCorrelated(const float s115e, const float s115f, const float s1160)
{
float s1161 = f_pow2(s115e);
float s1162 = (s115f * sqrt((s1161 + ((1.0 - s1161) * f_pow2(s1160)))));
float s1163 = (s1160 * sqrt((s1161 + ((1.0 - s1161) * f_pow2(s115f)))));
return (0.5 / max((s1162 + s1163), 9.99999997e-07));
}
float f_D_GGX(const float s1165, const float s1166)
{
float s1167 = f_pow2(s1165);
float s1168 = ((f_pow2(s1166) * (s1167 - 1.0)) + 1.0);
return ((0.318309873 * s1167) / f_pow2(s1168));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 s116a, const float3 s116b, const float3 s116c, const _sPhysicalMaterial_0 s116d)
{
float3 s116e = s116d._uspecularColorBlended;
float s116f = s116d._uspecularF90;
float s1170 = max(s116d._uroughness, 0.0450000018);
float s1171 = f_pow2(s1170);
float3 s1172 = normalize((s116a + s116b));
float s1173 = clamp(dot(s116c, s116a), 0.0, 1.0);
float s1174 = clamp(dot(s116c, s116b), 0.0, 1.0);
float s1175 = clamp(dot(s116c, s1172), 0.0, 1.0);
float s1176 = clamp(dot(s116b, s1172), 0.0, 1.0);
float3 s1177 = f_F_Schlick(s116e, s116f, s1176);
float s1178 = f_V_GGX_SmithCorrelated(s1171, s1173, s1174);
float s1179 = f_D_GGX(s1171, s1175);
return (s1177 * (s1178 * s1179));
}
void f_computeMultiscattering(const float2 s11b1, const float3 s11b2, const float s11b3, inout float3 s11b4, inout float3 s11b5)
{
float3 s11b6 = s11b2;
float3 s11b7 = ((s11b6 * s11b1.x) + (s11b3 * s11b1.y));
float s11b8 = (s11b1.x + s11b1.y);
float s11b9 = (1.0 - s11b8);
float3 s11ba = (s11b6 + ((1.0 - s11b6) * 0.0476190001));
float3 s11bb = ((s11b7 * s11ba) / (1.0 - (s11b9 * s11ba)));
(s11b4 += s11b7);
(s11b5 += (s11bb * s11b9));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 s11bd, const float3 s11be, const float3 s11bf, const float3 s11c0, const float3 s11c1, const _sPhysicalMaterial_0 s11c2, inout _sReflectedLight_0 s11c3)
{
float s11c4 = clamp(dot(s11bf, s11bd._udirection), 0.0, 1.0);
float3 s11c5 = (s11c4 * s11bd._ucolor);
float3 s11c6 = f_BRDF_GGX__sPhysicalMaterial_0(s11bd._udirection, s11c0, s11bf, s11c2);
(s11c3._udirectSpecular += ((s11c5 * s11c6) * s11c2._umultiScatteringCompensation));
float3 s11c7 = normalize((s11bd._udirection + s11c0));
float s11c8 = clamp(dot(s11c0, s11c7), 0.0, 1.0);
float3 s11c9 = f_F_Schlick(s11c2._uspecularColor, s11c2._uspecularF90, s11c8);
float3 s11ca = f_BRDF_Lambert(s11c2._udiffuseContribution);
(s11c3._udirectDiffuse += ((s11c5 * s11ca) * (1.0 - s11c9)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s11cc, const float3 s11cd, const float3 s11ce, const float3 s11cf, const float3 s11d0, const _sPhysicalMaterial_0 s11d1, inout _sReflectedLight_0 s11d2)
{
float3 s11d3 = {0.0, 0.0, 0.0};
float3 s11d4 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s11d1._udfg, s11d1._uspecularColor, s11d1._uspecularF90, s11d3, s11d4);
float3 s11d5 = ((s11cc * f_BRDF_Lambert(s11d1._udiffuseContribution)) * ((1.0 - s11d3) - s11d4));
(s11d2._uindirectDiffuse += s11d5);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s11d7, const float3 s11d8, const float3 s11d9, const float3 s11da, const float3 s11db, const float3 s11dc, const _sPhysicalMaterial_0 s11dd, inout _sReflectedLight_0 s11de)
{
float3 s11df = {0.0, 0.0, 0.0};
float3 s11e0 = {0.0, 0.0, 0.0};
float3 s11e1 = {0.0, 0.0, 0.0};
float3 s11e2 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s11dd._udfg, s11dd._uspecularColor, s11dd._uspecularF90, s11df, s11e0);
f_computeMultiscattering(s11dd._udfg, s11dd._udiffuseColor, s11dd._uspecularF90, s11e1, s11e2);
float3 s11e3 = lerp(s11df, s11e1, s11dd._umetalness);
float3 s11e4 = lerp(s11e0, s11e2, s11dd._umetalness);
float3 s11e5 = (s11d7 * (s11e3 + s11e4));
(s11de._uindirectSpecular += s11e5);
}
float f_getShadow_float4(const uint s11fe, in float2 s11ff, in float s1200, in float s1201, in float s1202, in float4 s1203)
{
float s1204 = {1.0};
(s1203.xyz /= s1203.w);
(s1203.z += s1201);
bool s14e4 = (s1203.x >= 0.0);
if (s14e4)
{
(s14e4 = (s1203.x <= 1.0));
}
bool s14e3 = s14e4;
if (s14e3)
{
(s14e3 = (s1203.y >= 0.0));
}
bool s14e2 = s14e3;
if (s14e2)
{
(s14e2 = (s1203.y <= 1.0));
}
bool s1205 = s14e2;
bool s14e5 = s1205;
if (s14e5)
{
(s14e5 = (s1203.z <= 1.0));
}
bool s1206 = s14e5;
if (s1206)
{
float2 s1207 = s11ff;
float2 s1208 = (s1203.xy * s1207);
float2 s1209 = floor((s1208 + 0.5));
float2 s120a = ((s1208 + 0.5) - s1209);
(s1209 = ((s1209 - 0.5) / s1207));
float2 s120b = (3.0 - (2.0 * s120a));
float2 s120c = (1.0 + (2.0 * s120a));
float2 s120d = (((((2.0 - s120a) / s120b) - 1.0) / s1207) * s1202);
float2 s120e = ((((s120a / s120c) + 1.0) / s1207) * s1202);
(s1204 = ((((((s120b.x * s120b.y) * gl_texture2D_comparisonLod(s11fe, vec3_ctor((s1209 + s120d), s1203.z), 0.0)) + ((s120c.x * s120b.y) * gl_texture2D_comparisonLod(s11fe, vec3_ctor((s1209 + vec2_ctor(s120e.x, s120d.y)), s1203.z), 0.0))) + ((s120b.x * s120c.y) * gl_texture2D_comparisonLod(s11fe, vec3_ctor((s1209 + vec2_ctor(s120d.x, s120e.y)), s1203.z), 0.0))) + ((s120c.x * s120c.y) * gl_texture2D_comparisonLod(s11fe, vec3_ctor((s1209 + s120e), s1203.z), 0.0))) / 16.0));
}
return lerp(1.0, s1204, s1200);
}
float3x3 f_getTangentFrame(in float3 s1210, in float3 s1211, in float2 s1212)
{
float3 s1213 = ddx(s1210);
float3 s1214 = ddy(s1210);
float2 s1215 = ddx(s1212);
float2 s1216 = ddy(s1212);
float3 s1217 = s1211;
float3 s1218 = cross(s1214, s1217);
float3 s1219 = cross(s1217, s1213);
float3 s121a = ((s1218 * s1215.x) + (s1219 * s1216.x));
float3 s121b = ((s1218 * s1215.y) + (s1219 * s1216.y));
float s121c = max(dot(s121a, s121a), dot(s121b, s121b));
float s14e6 = {0};
if ((s121c == 0.0))
{
(s14e6 = 0.0);
}
else
{
(s14e6 = rsqrt(s121c));
}
float s121d = s14e6;
return mat3_ctor((s121a * s121d), (s121b * s121d), s1217);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s1220 = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s1221 = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s1222 = _uemissive;
{
float s1223 = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s14e7 = {0};
if ((_uvDis >= 0.0))
{
(s14e7 = (s1223 > _uvDis));
}
else
{
(s14e7 = (s1223 < (-_uvDis)));
}
if (s14e7)
{
discard;
}
if ((s1223 > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s1224 = int_ctor((_uvChi.z + 0.5));
int s1225 = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s1224, s1225);
bool s1226 = (s1225 == 18);
bool s1227 = {false};
if (s1226)
{
(s1225 = 5);
}
float3 s1228 = {0.5, 0.5, 0.5};
(scf2 = 0.0);
(scf1 = 0.75);
(scf3 = 1.0);
(scf4 = 0.0);
(scf6 = 0.0);
(scf5 = float3(0.5, 0.5, 1.0));
float s1229 = length(_uvViewPosition);
float s122a = (1.0 - smoothstep(5.0, 11.0, s1229));
float2 s122b = (_uvUvp * 1280.0);
if ((s1224 < 12))
{
(scf5 = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s1224))).xyz);
}
float s14e8 = {0};
if ((s1224 == 11))
{
(s14e8 = 1.0);
}
else
{
(s14e8 = scf5.z);
}
(scf3 = s14e8);
if ((s1224 < 8))
{
float s122c = max(smoothstep(0.340000004, 0.159999996, scf3), smoothstep(0.720000029, 0.920000017, length(((scf5.xy * 2.0) - 1.0))));
(scf3 = lerp(scf3, 0.720000029, s122c));
(scf5.xy = lerp(scf5.xy, float2(0.5, 0.5), s122c));
bool s14e9 = (_uvChi.x > 44.5);
if (s14e9)
{
(s14e9 = (_uvChi.x < 49.5));
}
if (s14e9)
{
(scf3 = 0.920000017);
(scf5 = float3(0.5, 0.5, 1.0));
}
else
{
if ((s1224 == 1))
{
(scf3 = max(scf3, 0.75));
(scf5.xy = lerp(scf5.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s14ea = (s1225 != 2);
if (s14ea)
{
(s14ea = (_uvCav > -5.0));
}
if (s14ea)
{
(scf3 = lerp(scf3, 1.0, 0.5));
(scf5.xy = lerp(scf5.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s1225 == 15))
{
(scf3 = lerp(scf3, 1.0, 0.850000024));
(scf5.xy = lerp(scf5.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s14ec = (s1224 == 3);
if (s14ec)
{
(s14ec = (f_grezza(54.0).w > 0.5));
}
bool s14eb = s14ec;
if (s14eb)
{
(s14eb = (_uvRest.y > 0.600000024));
}
bool s122d = s14eb;
if (s122d)
{
(scf5 = float3(0.5, 0.5, 1.0));
(scf3 = 1.0);
}
(scf0 = 0.0);
bool s14ed = (_uvChi.x > 44.5);
if (s14ed)
{
(s14ed = (_uvChi.x < 46.5));
}
bool s122e = s14ed;
bool s14ee = (_uvCav > -5.0);
if (s14ee)
{
(s14ee = (!s122e));
}
bool s122f = s14ee;
bool s14f4 = ((!gl_FrontFacing) && s122f);
if (s14f4)
{
(s14f4 = (_uvCav < 1.04999995));
}
bool s14f3 = s14f4;
if (s14f3)
{
(s14f3 = (s1224 < 3));
}
bool s14f2 = s14f3;
if (s14f2)
{
(s14f2 = (abs(_uvRest.x) > 0.129999995));
}
bool s14f1 = s14f2;
if (s14f1)
{
(s14f1 = (abs(_uvRest.x) < 0.519999981));
}
bool s14f0 = s14f1;
if (s14f0)
{
(s14f0 = (_uvRest.y < 1.45000005));
}
bool s14ef = s14f0;
if (s14ef)
{
(s14ef = (_uvRest.y > 0.970000029));
}
if (s14ef)
{
discard;
}
if ((s1224 == 13))
{
float s1230 = floor((_uvUvp.x * 8.0));
float s1231 = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s1232 = (_uvUvp.y * 2000.0);
float s1233 = abs((s1231 - 0.5));
float4 s1234 = f_tinta(0.0);
float4 s1235 = f_tinta(1.0);
float4 s1236 = f_tinta(2.0);
float3 s1237 = f_davantiPista_int(_uvRest.y, (int_ctor(((f_grezza(59.0).w * 255.0) + 0.5)) - 1), s1234.xyz, s1235.xyz, f_tinta(3.0).xyz);
float s1238 = max((fwidth(s1232) * exp2(_uuScarto)), 0.00100000005);
(scf0 = 1.0);
if ((_uvChi.x == 25.0))
{
float4 s1239 = f_grezza(29.0);
int s123a = (int_ctor(((s1239.w * 255.0) + 0.5)) - 1);
float s123b = {0};
if ((s123a < 7))
{
(s1234.xyz = f_taglioCalzone_int(s1234.xyz, f_lin_float4(s1239), s123a, 0.000600000028, s123b));
}
}
if ((s1230 < 0.5))
{
float s123c = smoothstep(0.135000005, 0.125, s1233);
float s123d = (smoothstep(0.170000002, 0.155000001, s1233) * (1.0 - s123c));
float s123e = ((smoothstep(0.0299999993, 0.0199999996, abs((s1233 - 0.330000013))) * step(0.379999995, frac((s1232 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1238)));
float s123f = frac(((s1232 / 2.5999999) + (step(0.5, s1231) * 0.5)));
float s1240 = (smoothstep(0.119999997, 0.239999995, s123f) * smoothstep(0.879999995, 0.75999999, s123f));
float s1241 = (1.0 - smoothstep(0.699999988, 1.60000002, s1238));
(s1228 = (s1237 * 0.959999979));
(s1228 = lerp(s1228, (s1236.xyz * 0.550000012), s123d));
(s1228 = lerp(s1228, lerp((s1236.xyz * 0.620000005), (s1236.xyz * lerp(0.280000001, 1.14999998, s1240)), s1241), s123c));
(s1228 *= (1.0 + (0.5 * s123e)));
(scf3 = (1.0 - (0.550000012 * s123d)));
(scf6 = (((((s123c * s1240) * s1241) * 0.000600000028) - (s123e * 0.000199999995)) * s122a));
(scf1 = lerp(0.819999993, 0.419999987, s123c));
(scf0 = (1.0 - s123c));
}
else
{
if ((s1230 < 1.5))
{
(s1228 = lerp(s1236.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(scf1 = 0.360000014);
(scf2 = 0.550000012);
(scf0 = 0.0);
}
else
{
if ((s1230 >= 3.0))
{
(s1228 = f_tessutoCucito(_uvUvp, s1234.xyz, s1235.xyz, s1236.xyz, scf6, scf1));
(scf6 *= s122a);
}
else
{
if ((s1232 >= 200.0))
{
float s14f5 = {0};
if ((_uvChi.x > 24.5))
{
(s14f5 = 1.0);
}
else
{
(s14f5 = 0.0);
}
(s1228 = f_rifinituraTuta(s1231, s1232, s1234.xyz, s1235.xyz, s1236.xyz, s1237, s14f5, scf6, scf1, scf2, scf0));
(scf6 *= s122a);
}
else
{
(s1228 = (s1237 * 0.800000012));
float s1242 = ((smoothstep(0.0179999992, 0.00999999978, abs((s1233 - 0.400000006))) * step(0.379999995, frac((s1232 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s1238)));
(s1228 *= (1.0 + (0.699999988 * s1242)));
(scf6 = (((-s1242) * 0.000199999995) * s122a));
(scf1 = 0.800000012);
}
}
}
}
}
else
{
if ((s1225 == 8))
{
float4 s1243 = f_grezza(55.0);
float4 s1244 = f_grezza(56.0);
float3 s1245 = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s1243.x * 4.0) + 0.5)))).xyz;
bool s14f6 = (_uvUvp.x > 0.200000003);
if (s14f6)
{
(s14f6 = (_uvUvp.y > 0.870000005));
}
bool s1247 = s14f6;
bool s14f8 = (!s1247);
if (s14f8)
{
(s14f8 = (_uvUvp.y > 0.61500001));
}
bool s14f7 = s14f8;
if (s14f7)
{
(s14f7 = (_uvRest.y > 1.54999995));
}
bool s1248 = s14f7;
float4 s1249 = f_tinta(0.0);
if (s1247)
{
(s1228 = f_irideGente(s1245, f_lin_float4(f_grezza(57.0)), _uvUvp, s1229, _uvCav));
(scf1 = 0.159999996);
(scf5.xy = float2(0.5, 0.5));
}
else
{
if (s1248)
{
float s124a = (smoothstep(0.419999987, 0.600000024, (s1245.y / max(0.00999999978, s1245.x))) * smoothstep(0.0350000001, 0.119999997, s1245.x));
(s1228 = lerp((s1245 * float3(1.35000002, 0.850000024, 0.819999993)), (float3(0.75999999, 0.689999998, 0.579999983) * lerp(0.5, 1.0, smoothstep(0.0500000007, 0.319999993, s1245.x))), s124a));
(scf1 = lerp(0.850000024, 0.25999999, s124a));
(scf3 = lerp(0.300000012, 1.0, s124a));
(scf7 = s124a);
}
else
{
(s1245 = lerp(float3(0.5, 0.223000005, 0.134000003), s1245, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s124b = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s15bf = ((s124b.x - 0.0480000004) / 0.0240000002);
float s15c0 = ((s124b.y - 1.64600003) / 0.0219999999);
float s15c1 = (s124b.x / 0.0179999992);
float s15c2 = ((s124b.y - 1.648) / 0.0170000009);
float s124c = ((exp(((-(s15bf * s15bf)) - (s15c0 * s15c0))) + ((0.899999976 * exp(((-(s15c1 * s15c1)) - (s15c2 * s15c2)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s124b.x)) * step(abs((s124b.y - 1.66499996)), 0.0399999991)));
(s1228 = ((s1245 * s1249.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s1228 = lerp(s1228, (s1228 * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s124c, 0.0, 1.0) * s1244.y) * 0.550000012)));
{
float s124d = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s124e = (smoothstep(1.70000005, 1.73500001, s124b.y) * s124d);
float s124f = (smoothstep(1.625, 1.60000002, s124b.y) * s124d);
float s15c3 = ((s124b.x - 0.0340000018) / 0.0160000008);
float s15c4 = ((s124b.y - 1.67200005) / 0.00800000038);
float s1250 = (exp(((-(s15c3 * s15c3)) - (s15c4 * s15c4))) * s124d);
float s1251 = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s1228 *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s124e) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s124f)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s1250)) * (1.0 + (s1251 * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s1252 = f_tinta(5.0).xyz;
float3 s1253 = f_tinta(10.0).xyz;
float s1254 = {0.0};
float s1255 = {0.0};
float s1256 = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s1257 = f_grezza(58.0);
float3 s1258 = f_testaModello_float4(_uvRest, s1257);
float s1259 = abs(degrees(atan_emu(s1258.x, (s1258.z - 0.00800000038))));
float s125a = f_attaccatura(s1259, s1244.z);
float s125b = ((f_onde(vec2_ctor((s1259 * 1.89999998), (s1258.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s1259 * 5.0), (s1258.y * 160.0))) * 0.00600000005));
float s125c = (((s1258.y - s125a) + s125b) - 0.00800000038);
float s125d = ((smoothstep(-0.00400000019, 0.00999999978, s125c) * s1244.x) * (1.0 - (s1257.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s1258.y - (s125b * 2.0))))), smoothstep(68.0, 58.0, s1259)))));
float s125e = f_caso(floor((_uvUvp * 1500.0)));
(s125d *= lerp(lerp(0.349999994, 1.0, s125e), 1.0, smoothstep(0.449999988, 0.899999976, s1244.x)));
(s1228 = lerp(s1228, (lerp(s1252, s1228, (0.300000012 * s1257.w)) * lerp((0.579999983 + (0.360000014 * s1256)), 0.800000012, s1257.w)), clamp(s125d, 0.0, 0.970000029)));
(s1254 = s125d);
(scf3 *= (1.0 - (0.200000003 * s125d)));
}
float3 s125f = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s1260 = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, ((fwidth(_uvUvp.x) * exp2(_uuScarto)) * 2600.0))));
float s1261 = clamp(((max((s125f.y * s1243.y), (s125f.z * s1243.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s1260))), 0.0, 0.920000017);
(s1228 = lerp(s1228, lerp((s1253 * (0.699999988 + (0.400000006 * s1260))), (s1228 * 0.5), 0.180000007), s1261));
bool s14f9 = (f_grezza(58.0).x > 0.100000001);
if (s14f9)
{
(s14f9 = (_uvRest.z > 0.0500000007));
}
if (s14f9)
{
float4 s1262 = f_grezza(58.0);
float3 s1263 = f_testaModello_float4(_uvRest, s1262);
float s1264 = s1263.y;
float s1265 = abs(s1263.x);
float s1266 = ((1.69550002 + (0.00879999995 * sin((clamp(((s1265 - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s1265)));
float s1267 = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s1265))));
float s1268 = (((smoothstep(s1267, (s1267 * 0.25), abs((s1264 - s1266))) * smoothstep(0.0115, 0.0199999996, s1265)) * smoothstep(0.0595000014, 0.0500000007, s1265)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s1265 * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s1228 = lerp(s1228, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s1268 * 0.720000029)));
}
{
float s1269 = ((f_grezza(58.0).x * (1.0 - step(0.899999976, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s1269 > 0.5))
{
float2 s126a = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s126b = ((_uvUvp.y * 1024.0) > 413.0);
float s14fa = {0};
if (s126b)
{
(s14fa = 18.5);
}
else
{
(s14fa = 16.5);
}
float s126c = (s14fa * sqrt(max(0.0, (1.0 - pow((s126a.x / 50.0), 2.20000005)))));
float s126d = (smoothstep(1.20000005, -1.20000005, (s126a.y - s126c)) * step(s126a.x, 50.0));
float s126e = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s126f = (s126d * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s126e * 91.0), 2.0))));
float3 s14fb = {0, 0, 0};
if ((s126e < 0.400000006))
{
(s14fb = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s14fc = {0, 0, 0};
if ((s126e < 0.699999988))
{
(s14fc = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s14fc = float3(0.980000019, 0.660000026, 0.600000024));
}
(s14fb = s14fc);
}
float3 s1270 = s14fb;
(s1228 *= lerp(float3(1.0, 1.0, 1.0), s1270, s126f));
(s1255 = s126d);
}
}
(scf1 = lerp(0.5, 0.720000029, s1261));
(scf1 = lerp(scf1, 0.300000012, s1255));
(scf1 = lerp(scf1, 0.860000014, clamp(s1254, 0.0, 1.0)));
float s15c5 = (s124b.x / 0.0299999993);
(scf1 -= ((0.100000001 * exp((-(s15c5 * s15c5)))) * step(1.62, s124b.y)));
float2 s1271 = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(scf5.xy += ((s1271 * s1243.w) * 1.5));
(scf6 = (((s1256 * 0.000119999997) + ((s1261 * s1256) * 0.000600000028)) * s122a));
(s1228 = lerp(s1228, (s1228 * float3(0.899999976, 0.819999993, 0.800000012)), (s1243.w * 0.300000012)));
{
float2 s1272 = (_uvUvp * 1450.0);
float s1273 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(s1272.x) * exp2(_uuScarto)), (fwidth(s1272.y) * exp2(_uuScarto)))));
if ((s1273 > 0.00999999978))
{
float2 s1274 = floor(s1272);
float2 s1275 = ((frac(s1272) - 0.5) - ((vec2_ctor(f_caso(s1274), f_caso((s1274 + 5.0))) - 0.5) * 0.600000024));
float s15c6 = ((s124b.x - 0.0199999996) / 0.0299999993);
float s15c7 = ((s124b.y - 1.65499997) / 0.0350000001);
float s1276 = ((smoothstep(0.340000004, 0.0500000007, length(s1275)) * (0.349999994 + (0.649999976 * f_caso((s1274 + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s15c6 * s15c6)) - (s15c7 * s15c7)))));
float s1277 = f_onde((_uvUvp * 210.0));
(scf6 -= (((s1276 * 5.99999985e-05) * s1273) * (1.0 - s1261)));
(s1228 *= (1.0 - ((s1276 * 0.129999995) * s1273)));
(scf1 += ((0.0799999982 * s1276) * s1273));
(s1228 *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s1277 - 0.5) * 1.20000005) * s1273)));
}
}
if ((s1229 < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s1243.w, s1229, scf6, scf1, scf3);
}
}
}
}
else
{
bool s14fd = (s1225 == 7);
if ((!s14fd))
{
(s14fd = (s1225 == 9));
}
if (s14fd)
{
float3 s1278 = f_tinta(0.0).xyz;
if ((s1225 == 9))
{
(s1228 = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
(s1228 = ((lerp(s1228, float3(0.5, 0.223000005, 0.134000003), smoothstep(0.0520000011, 0.0120000001, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))))) * s1278) * float3(1.85000002, 2.9000001, 3.5999999)));
(scf1 = 0.550000012);
}
else
{
(scf5 = float3(0.5, 0.5, 1.0));
(scf3 = 1.0);
(s1228 = ((float3(0.5, 0.223000005, 0.134000003) * s1278) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s1228, s1229);
}
}
else
{
if ((s1224 == 12))
{
float4 s1279 = f_tinta(0.0);
float4 s127a = f_tinta(1.0);
float4 s127b = f_tinta(2.0);
float s127c = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s127d = ((_uvUvp.y * 2.0) - 1.0);
float s127e = max((fwidth(s127c) * exp2(_uuScarto)), 0.00999999978);
float s127f = max((fwidth(s127d) * exp2(_uuScarto)), 0.00100000005);
float s1280 = (1.0 - smoothstep(0.600000024, 2.20000005, s127e));
(scf5 = float3(0.5, 0.5, 1.0));
(scf3 = 1.0);
float s1281 = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s1282 = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s1283 = (smoothstep((0.0199999996 + s127f), (0.0199999996 - s127f), s127d) * smoothstep(9.0, 11.0, s127c));
float s1284 = (smoothstep((-9.0 - s127e), (-9.0 + s127e), s127c) * smoothstep((9.0 + s127e), (9.0 - s127e), s127c));
(s1228 = (s1279.xyz * (0.860000014 + (0.219999999 * s1281))));
(scf1 = 0.720000029);
(scf6 = (((s1282 - 0.5) * 0.000199999995) * s1280));
float s1285 = (step(0.5, frac((s127c * 0.550000012))) * (1.0 - s1283));
(s1228 *= (1.0 - ((0.0700000003 * s1285) * s1280)));
float s1286 = smoothstep(0.0500000007, 0.349999994, s127d);
float s1287 = ((s1286 * smoothstep(76.0, 80.0, s127c)) * smoothstep(102.0, 98.0, s127c));
float s1288 = (abs((frac(((s127c - 104.0) / 11.5)) - 0.5)) * 11.5);
float s1289 = ((s1286 * smoothstep(104.0, 106.0, s127c)) * smoothstep(1.60000002, 0.200000003, s1288));
(scf6 -= ((s1289 * 0.0013) * s1280));
(s1228 *= (1.0 - ((0.400000006 * s1289) * s1280)));
(scf3 *= (1.0 - ((0.300000012 * s1289) * s1280)));
float s128a = min(min(abs((s127c - 78.0)), abs((s127c - 100.0))), abs((s127c - 40.0)));
float s128b = (s1286 * smoothstep(1.5, 0.200000003, s128a));
(scf6 += (((s1287 * 0.00120000006) * s1280) - ((s128b * 0.00100000005) * s1280)));
(s1228 = lerp(s1228, (s127a.xyz * (0.899999976 + (0.200000003 * s1281))), (s1287 * 0.850000024)));
(s1228 *= (1.0 - ((0.349999994 * s128b) * s1280)));
(s1228 = lerp(s1228, (s127a.xyz * ((0.620000005 + (0.300000012 * s1281)) + (0.180000007 * s1282))), s1283));
(scf1 = lerp(scf1, 0.550000012, s1283));
(scf6 += ((s1283 * (((s1282 - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s127c * 0.550000012) + (3.0 * s1281)))) * smoothstep(12.0, 40.0, s127c)))) * s1280));
float s128c = (smoothstep(0.100000001, 0.0199999996, abs((s127d - 0.0199999996))) * smoothstep(12.0, 16.0, s127c));
(scf6 -= ((s128c * 0.000899999985) * s1280));
(s1228 *= (1.0 - ((0.400000006 * s128c) * s1280)));
float s128d = ((smoothstep(0.0500000007, 0.0, abs((abs((s127d - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s127c / 3.4000001)))) * smoothstep(12.0, 16.0, s127c));
(s1228 = lerp(s1228, ((s1228 * 1.60000002) + 0.0500000007), ((s128d * 0.5) * s1280)));
(s1228 = lerp(s1228, (s127b.xyz * (0.850000024 + (0.200000003 * s1282))), s1284));
(scf6 += ((s1284 * 0.00139999995) * s1280));
if ((s127c < -9.0))
{
float s128e = sin((s127c * 1.70000005));
(scf6 += ((s128e * 0.000500000024) * s1280));
(s1228 *= (0.860000014 + ((0.100000001 * s128e) * s1280)));
}
float3 s128f = (_uvRest * 1000.0);
float s1290 = ((f_onde(vec2_ctor(((s128f.x * 0.109999999) + (s128f.z * 0.0500000007)), ((s128f.y * 0.109999999) - (s128f.z * 0.0799999982)))) * 0.600000024) + (f_onde(vec2_ctor(((s128f.x * 0.370000005) + (s128f.z * 0.209999993)), ((s128f.y * 0.349999994) - (s128f.z * 0.239999995)))) * 0.400000006));
float s1291 = (smoothstep(0.600000024, 0.74000001, s1290) * s1286);
(s1228 = lerp(s1228, float3(0.800000012, 0.850000024, 0.910000026), ((s1291 * smoothstep(60.0, 110.0, s127c)) * 0.419999987)));
(scf1 = lerp(scf1, 0.860000014, (s1291 * 0.600000024)));
}
else
{
if ((s1225 == 10))
{
float4 s1292 = f_tinta(0.0);
(s1228 = s1292.xyz);
(scf1 = s1292.w);
float s1293 = (_uvChi.x - 30.0);
float s1294 = _uvRest.y;
float s1295 = ((_uvUvp.y - 0.5) * 40.0);
float s1296 = ((fwidth((_uvUvp.x * 1000.0)) * exp2(_uuScarto)) + (fwidth((_uvRest.y * 1000.0)) * exp2(_uuScarto)));
float s1297 = (1.0 - smoothstep(0.5, 1.60000002, s1296));
bool s1298 = (f_tinta((-s1293)).w > 0.5);
(scf5 = float3(0.5, 0.5, 1.0));
(scf3 = clamp((0.620000005 + (s1294 * 3.20000005)), 0.5, 1.0));
float s1299 = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s129a = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s129b = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s1294 * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s1294 * 83.0))) * 0.349999994));
float2 s129c = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s129d = ((s129c.x * 0.246999994) + (s129c.y * 0.968999982));
float s129e = ((s129c.x * 0.968999982) - (s129c.y * 0.246999994));
float s129f = (max((fwidth(s129d) * exp2(_uuScarto)), (fwidth(s1294) * exp2(_uuScarto))) * 1000.0);
float s12a0 = (1.0 - smoothstep(0.5, 1.60000002, s129f));
if ((s1293 > 3.5))
{
(scf2 = 0.899999976);
(scf1 = (0.300000012 + (0.180000007 * s1299)));
}
else
{
if ((s1293 > 2.5))
{
(scf1 = 0.819999993);
(s1228 *= (0.800000012 + (0.400000006 * s1299)));
(s1228 += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s129b)) * step(s1294, 0.0599999987)));
(scf6 = ((s129a * 0.000300000014) * s1297));
}
else
{
bool s14fe = s1298;
if (s14fe)
{
(s14fe = (s1293 < 1.5));
}
if (s14fe)
{
float s12a1 = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s15c8 = ((s12a1 - 0.0920000002) / 0.0299999993);
float s12a2 = ((exp((-(s15c8 * s15c8))) * smoothstep(0.0549999997, 0.0850000009, s1294)) * smoothstep(0.135000005, 0.100000001, s1294));
float s12a3 = sin(((s12a1 * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(scf6 = ((((s129a - 0.5) * 0.000500000024) + ((s12a2 * s12a3) * 0.00100000005)) * s1297));
(s1228 *= ((0.800000012 + (0.25999999 * s1299)) + (0.159999996 * s129a)));
(s1228 *= (1.0 - ((0.219999999 * s12a2) * smoothstep(0.200000003, -0.899999976, s12a3))));
float s12a4 = ((smoothstep(0.5, 0.779999971, s129b) * max(smoothstep(0.135000005, 0.165000007, s12a1), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s1294));
(s1228 = lerp(s1228, ((s1228 * 1.45000005) + 0.0350000001), (s12a4 * 0.699999988)));
(scf1 += ((0.100000001 * s129a) + (0.119999997 * s12a4)));
if ((s1293 > 0.5))
{
(scf1 = 0.850000024);
(scf6 += ((0.00079999998 * s1297) * s129a));
}
else
{
float s12a5 = ((((s129d - 0.145999998) + ((s129e * s129e) * 9.0)) + ((s1294 - 0.0700000003) * 0.349999994)) * 1000.0);
float s12a6 = (((s129d - 0.061999999) + ((s1294 - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s12a5) < abs(s1295)))
{
(s1295 = s12a5);
}
bool s14ff = (abs(s129e) > 0.0240000002);
if (s14ff)
{
(s14ff = (abs(s12a6) < abs(s1295)));
}
if (s14ff)
{
(s1295 = s12a6);
}
(scf6 += (((smoothstep(-0.600000024, 0.400000006, s12a5) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s12a6) * step(0.0240000002, abs(s129e))) * 0.000600000028)) * s12a0));
(s1297 = max(s1297, s12a0));
float s12a7 = abs((abs(s1295) - 2.20000005));
float s1500 = {0};
if ((abs((s1295 - s12a5)) < 0.00999999978))
{
(s1500 = (s129e * 1000.0));
}
else
{
float s1501 = {0};
if ((abs((s1295 - s12a6)) < 0.00999999978))
{
(s1501 = (s1294 * 1200.0));
}
else
{
(s1501 = (_uvUvp.x * 1000.0));
}
(s1500 = s1501);
}
float s12a8 = (smoothstep(0.75, 0.25, s12a7) * step(0.340000004, frac((s1500 / 3.79999995))));
(scf6 -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s1295))) * s1297));
(scf6 += ((0.000500000024 * s12a8) * s1297));
(s1228 *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s1295))) * s1297)));
(s1228 = lerp(s1228, ((s1228 * 1.89999998) + 0.0599999987), ((s12a8 * 0.75) * s1297)));
}
}
else
{
if ((s1293 > 1.5))
{
float s1502 = {0};
if (s1298)
{
(s1502 = 0.800000012);
}
else
{
(s1502 = 0.360000014);
}
(scf1 = s1502);
if (s1298)
{
(s1228 *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(scf1 = (s1292.w + (0.100000001 * s1299)));
(s1228 *= (0.930000007 + (0.100000001 * s1299)));
if ((s1293 < 0.5))
{
(scf6 += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s129e - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s1294)) * s12a0));
}
int s12a9 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s1504 = (s12a9 >= 0);
if (s1504)
{
(s1504 = (s129e > 0.0));
}
bool s1503 = s1504;
if (s1503)
{
(s1503 = (s1294 < 0.109999999));
}
if (s1503)
{
float s1505 = {0};
if ((_uvRest.x > 0.0))
{
(s1505 = -0.0120000001);
}
else
{
(s1505 = 0.0120000001);
}
float2 s12aa = f_scritta_int(s12a9, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s129d), s1294), vec2_ctor(s1505, 0.0469999984), 0.0900000036);
float s12ab = smoothstep(0.25, 0.75, max(s12aa.x, s12aa.y));
float3 s1506 = {0, 0, 0};
if ((dot(s1292.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s1506 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s1506 = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s1228 = lerp(s1228, s1506, s12ab));
}
float s12ac = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s1294));
(s1228 = lerp(s1228, ((s1228 * 0.699999988) + 0.159999996), ((s12ac * 0.5) * s1297)));
(scf1 += ((0.25 * s12ac) * s1297));
}
}
}
}
float s12ad = max(s129f, ((fwidth(s129e) * exp2(_uuScarto)) * 1000.0));
bool s1507 = (!s1298);
if (s1507)
{
(s1507 = (s122a > 0.00100000005));
}
if (s1507)
{
float s12ae = (s122a * (1.0 - smoothstep(0.540000021, 1.64999998, s12ad)));
float s12af = (s122a * (1.0 - smoothstep(1.70000005, 5.19999981, s12ad)));
float s12b0 = ((s129a - 0.5) * s12ae);
float s12b1 = (s1299 - 0.5);
bool s12b2 = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s1293 < 1.5))
{
float s12b3 = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s122a);
float s12b4 = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s1294 - 0.0260000005))));
float s12b5 = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s1294 - 0.119999997) - (0.0419999994 * s129d)))));
float s12b6 = (max(s12b4, s12b5) * s12af);
float s12b7 = max(s12b3, (0.560000002 * s12b6));
(scf3 *= (1.0 - (0.560000002 * s12b7)));
float s12b8 = max(smoothstep(0.103, 0.158000007, s129d), (1.0 - smoothstep(-0.108000003, -0.075000003, s129d)));
float s12b9 = max(s12b8, smoothstep(0.0250000004, 0.0460000001, abs(s129e)));
float s12ba = ((s12b9 * (1.0 - smoothstep(0.0359999985, 0.0900000036, s1294))) * smoothstep(0.319999993, 0.680000007, s129b));
float s12bb = abs((frac(((((270.0 * s1294) + (15.0 * s129d)) + (7.0 * abs(s129e))) + (0.189999998 * s12b1))) - 0.5));
float s12bc = (((1.0 - smoothstep(0.0149999997, 0.140000001, s12bb)) * s12ba) * s12ae);
float3 s12bd = (s1228 * ((0.949999988 + (0.0719999969 * s12b1)) + (0.0520000011 * s12b0)));
(s12bd = lerp(s12bd, vec3_ctor(dot(s1228, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s1228 = (lerp(s1228, s12bd, s122a) * (1.0 - (0.379999995 * s12b7))));
(s1228 = lerp(s1228, ((s1228 * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s12bc * 0.709999979)));
float s1508 = {0};
if ((s1293 < 0.5))
{
(s1508 = 0.540000021);
}
else
{
(s1508 = 0.610000014);
}
float s12be = ((s1508 + (0.0900000036 * s12b1)) + (0.0949999988 * s12b0));
float s12bf = max(0.0, ((scf1 - s1292.w) - (0.100000001 * s1299)));
(scf1 = lerp(scf1, (((s12be + (0.104999997 * s12ba)) + (0.100000001 * s12b7)) + s12bf), s122a));
(scf6 += (((0.00013 * s12b0) - (0.000220000002 * s12bc)) - (0.000349999988 * s12b6)));
}
else
{
if ((s1293 > 3.5))
{
float s12c0 = abs((frac((((590.0 * s1294) + (34.0 * s129d)) - (0.0799999982 * s12b1))) - 0.5));
float s12c1 = ((0.25 - s12c0) * s12ae);
float s1509 = {0};
if (s12b2)
{
(s1509 = 0.419999987);
}
else
{
(s1509 = 0.219999999);
}
float3 s12c2 = lerp(s1228, float3(0.460000008, 0.50999999, 0.560000002), s1509);
(s1228 = (lerp(s1228, s12c2, s122a) * ((1.0 + (0.219999999 * s12c1)) + (0.0549999997 * s12b0))));
(scf2 = lerp(scf2, 0.75999999, s122a));
(scf1 = lerp(scf1, ((0.414999992 + (0.140000001 * s12c1)) + (0.0799999982 * s12b0)), s122a));
(scf6 += (s12c1 * 0.000150000007));
}
else
{
if ((s1293 > 2.5))
{
float s12c3 = (1.0 - smoothstep(0.0189999994, 0.0240000002, s1294));
float s12c4 = smoothstep(0.0260000005, 0.0520000011, abs((s129d - 0.0109999999)));
float s12c5 = abs((frac(((56.0 * s129d) + (8.0 * abs(s129e)))) - 0.5));
float s12c6 = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s12c5)) * s12c3) * s12c4) * s12af);
float s12c7 = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s1294)) * s12c4) * s122a);
(s1228 *= ((1.0 - (0.379999995 * s12c6)) + (0.100000001 * s12b0)));
(s1228 += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s12c7));
(scf3 *= (1.0 - (0.340000004 * s12c6)));
float s150a = {0};
if (s12b2)
{
(s150a = 0.74000001);
}
else
{
(s150a = 0.860000014);
}
(scf1 = lerp(scf1, ((s150a + (0.0500000007 * s12b0)) - (0.119999997 * s12c6)), s122a));
(scf6 += ((0.000230000005 * s12b0) - (0.000850000011 * s12c6)));
}
else
{
float s12c8 = ((0.25 - abs((frac(((242.0 * s1294) + (15.0 * s129e))) - 0.5))) * s12ae);
(s1228 *= ((1.0 + (0.180000007 * s12c8)) + (0.0649999976 * s12b0)));
(scf1 = lerp(scf1, ((0.50999999 + (0.0649999976 * s12b1)) + (0.115000002 * s12c8)), s122a));
(scf6 += (0.000300000014 * s12c8));
}
}
}
}
float s12c9 = ((f_onde(vec2_ctor(((s129d * 62.0) + (s1294 * 21.0)), ((s129e * 74.0) + (s1294 * 83.0)))) * 0.620000005) + (f_onde(vec2_ctor(((s129d * 171.0) - (s1294 * 60.0)), ((s129e * 160.0) + (s1294 * 214.0)))) * 0.379999995));
float s12ca = ((smoothstep(0.0489999987, 0.00600000005, (s1294 + (0.0340000018 * (s12c9 - 0.5)))) * smoothstep(0.560000002, 0.689999998, s12c9)) * step(0.00150000001, s1294));
(s1228 = lerp(s1228, float3(0.779999971, 0.829999983, 0.899999976), (s12ca * 0.779999971)));
(scf1 = lerp(scf1, 0.860000014, s12ca));
(scf2 *= (1.0 - s12ca));
(scf6 += ((s12ca * 0.000600000028) * s12a0));
if (s1298)
{
(s1228 *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s1294))));
}
}
else
{
if ((s1225 == 20))
{
float s12cb = (_uvUvp.x * 32.0);
float s12cc = floor(s12cb);
float s12cd = clamp(((frac(s12cb) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s12ce = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s12cf = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s12d0 = (_uvChi.x - (s12cf * 5.0));
float3 s12d1 = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s12cf * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s12d1 = max(s12d1, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s150b = (s12d0 > 0.5);
if (s150b)
{
(s150b = (s12d0 < 1.5));
}
if (s150b)
{
(s1228 = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s12cd * 22.0)))))));
(scf1 = 0.800000012);
}
else
{
float s12d2 = step(1.5, s12cf);
float s12d3 = floor((s12cc / 8.0));
float s150c = {0};
if ((s12d3 < 0.5))
{
(s150c = 5.0);
}
else
{
float s150d = {0};
if ((s12d3 < 1.5))
{
(s150d = 12.0);
}
else
{
float s150e = {0};
if ((s12d3 < 2.5))
{
(s150e = 34.0);
}
else
{
(s150e = 64.0);
}
(s150d = s150e);
}
(s150c = s150d);
}
float s12d4 = s150c;
float s12d5 = step(1.5, s12d3);
float s12d6 = ((s12cd * s12d4) + (((s12cd * (1.0 - s12cd)) * s12d4) * ((0.135000005 * sin((((s12ce * (7.0 + (s12d2 * 2.0))) + s12cc) + (2.5999999 * s12cd)))) + ((s12d5 * 0.0500000007) * sin((((s12ce * 13.0) + (s12cd * 9.0)) + (s12cc * 2.0)))))));
float s12d7 = floor(s12d6);
float s12d8 = f_caso(vec2_ctor((s12d7 + 0.5), (s12cc + 0.5)));
float s12d9 = f_caso(vec2_ctor(((s12cc * 3.0) + 1.5), (s12d7 + 7.5)));
float s12da = max((fwidth(s12d6) * exp2(_uuScarto)), 0.00100000005);
float s12db = f_caso(vec2_ctor((floor((s12d6 / 5.0)) + 0.5), (s12cc + 9.5)));
float s12dc = step(floor((_uvUvp.y * 16.0)), 0.5);
float s12dd = (s122a * (1.0 - smoothstep(0.5, 1.39999998, s12da)));
if ((s12cf == 2.0))
{
float s12de = (s122a * (1.0 - s12dd));
(s12d8 = lerp(s12d8, (0.349999994 + (0.300000012 * frac((s12cc * 0.617999971)))), (0.730000019 * s12de)));
(s12d9 = lerp(s12d9, 0.5, (0.519999981 * s12de)));
}
if ((s1229 < 14.0))
{
float s12df = max((fwidth(s12ce) * exp2(_uuScarto)), 0.00400000019);
float s12e0 = smoothstep(lerp(0.550000012, 0.219999999, s12dc), 1.0, s12ce);
float s12e1 = smoothstep(0.289999992, 0.50999999, abs((s12cd - 0.5)));
float s150f = {0};
if ((s12d2 > 0.5))
{
(s150f = (0.460000008 + (0.540000021 * s12d8)));
}
else
{
(s150f = (0.660000026 + (0.340000004 * s12d8)));
}
float s12e2 = (clamp((((lerp(s150f, (1.0 - (0.460000008 * ((0.349999994 * s12d8) + (0.649999976 * s12db)))), s12d5) - s12ce) / s12df) + 0.5), 0.0, 1.0) * clamp((((s12ce - (lerp(lerp(0.159999996, 0.0700000003, s12dc), 0.300000012, ((step(1.5, s12cf) * step(s12cf, 2.5)) * step(0.5, s12d3))) * s12d9)) / s12df) + 0.5), 0.0, 1.0));
float s1510 = {0};
if ((s12d3 < 0.5))
{
(s1510 = 0.620000005);
}
else
{
float s1511 = {0};
bool s1512 = (s12cf > 1.5);
if (s1512)
{
(s1512 = (s12cf < 2.5));
}
if (s1512)
{
(s1511 = 0.340000004);
}
else
{
(s1511 = 0.540000021);
}
(s1510 = s1511);
}
float s12e3 = (s1510 - ((lerp(0.460000008, 0.219999999, (step(1.5, s12cf) * step(s12cf, 2.5))) * max(max(s12e0, (s12e1 * smoothstep(0.119999997, 0.5, s12ce))), ((s12d5 * 0.550000012) * smoothstep(0.100000001, 0.449999988, s12ce)))) * (0.349999994 + lerp(s12d9, ((s12db * 0.600000024) + (s12d9 * 0.600000024)), s12d5))));
float s12e4 = (((s12e3 - abs((frac(s12d6) - 0.5))) / s12da) + 0.5);
(s12e2 *= lerp(lerp(1.0, min(1.0, (2.0 * s12e3)), s122a), clamp(s12e4, 0.0, 1.0), s12dd));
if ((s12e2 < 0.119999997))
{
discard;
}
(s107a = smoothstep(0.119999997, 0.75, s12e2));
}
float s1513 = {0};
bool s1514 = (s12cf > 1.5);
if (s1514)
{
(s1514 = (s12cf < 2.5));
}
if (s1514)
{
(s1513 = 0.720000029);
}
else
{
float s1515 = {0};
if ((s12d3 < 0.5))
{
(s1515 = 0.74000001);
}
else
{
(s1515 = 0.360000014);
}
(s1513 = s1515);
}
float s1516 = {0};
if ((s12d0 > 2.5))
{
(s1516 = 1.20000005);
}
else
{
float s1517 = {0};
if ((s12d0 > 1.5))
{
(s1517 = 0.720000029);
}
else
{
(s1517 = 1.0);
}
(s1516 = s1517);
}
float s15c9 = (abs((frac(s12d6) - 0.5)) * 2.0);
(s1228 = ((((((s12d1 * lerp(lerp(s1513, 0.899999976, s12dc), 1.0, smoothstep(0.0, 0.419999987, s12ce))) * lerp(1.0, (0.620000005 + (0.75999999 * s12d8)), (0.25 + (0.75 * s12dd)))) * lerp(1.0, (0.74000001 + (0.519999981 * s12db)), (s12d5 * (0.400000006 + (0.600000024 * s122a))))) * (1.0 - ((0.300000012 * s12dd) * (s15c9 * s15c9)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s12d6 * 0.449999988) * 11.0) / s12d4) + s12cc), (s12ce * 9.0)))))) * s1516));
(s1228 += ((s12d1 * 0.100000001) * smoothstep(0.550000012, 1.0, s12ce)));
float s1518 = {0};
bool s1519 = (s12d0 > 1.5);
if (s1519)
{
(s1519 = (s12d0 < 2.5));
}
if (s1519)
{
(s1518 = 0.449999988);
}
else
{
(s1518 = 1.0);
}
(s1079 = ((s1518 * smoothstep(0.0199999996, 0.300000012, s12ce)) * (0.600000024 + (0.800000012 * s12d8))));
(scf1 = 0.680000007);
{
float s12e5 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s12e5 > 0.00999999978))
{
float s151a = {0};
bool s151b = (s12cf > 1.5);
if (s151b)
{
(s151b = (s12cf < 2.5));
}
if (s151b)
{
(s151a = 1.0);
}
else
{
(s151a = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s12e6 = ((s151a * s12e5) * smoothstep(0.300000012, 0.949999988, ((s12ce + (0.5 * (s12d8 - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s1228 = lerp(s1228, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s12e6)));
(s1079 *= (1.0 - s12e6));
}
}
(scf3 = lerp(lerp(0.449999988, 0.949999988, s12dc), 1.0, smoothstep(0.0, 0.5, s12ce)));
float3 s12e7 = f_fibraCapelli(s12cd, s12ce, s12cc, s12dd, s12d2, s12d4);
(s1228 *= (s12e7.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s12ce)), s122a)));
if ((s12cf == 2.0))
{
float s12e8 = smoothstep(0.200000003, 0.699999988, dot(s12d1, float3(0.213, 0.714999974, 0.0719999969)));
float s12e9 = max(s1228.x, max(s1228.y, s1228.z));
float s12ea = smoothstep(0.0199999996, 0.300000012, s12ce);
float s12eb = smoothstep(0.579999983, 0.980000019, s12ce);
(s1228 *= lerp(1.0, ((0.779999971 + (0.219999999 * s12ea)) / (1.0 + (0.670000017 * max(0.0, (s12e9 - 0.400000006))))), s122a));
(s1079 *= lerp(1.0, (lerp(0.689999998, 0.340000004, s12e8) * (1.0 - (0.419999987 * s12eb))), s122a));
(scf1 += (0.0799999982 * s122a));
(s107a *= lerp(1.0, ((0.600000024 + (0.400000006 * s12ea)) * (1.0 - (0.319999993 * s12eb))), s122a));
}
bool s151c = (s12d0 > 3.5);
if (s151c)
{
(s151c = (s12cf == 1.0));
}
if (s151c)
{
(s1228 *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s12ce)));
(scf1 = 0.75999999);
(s1079 *= 0.25999999);
}
(s1077 = vec3_ctor(((frac(s12d6) - 0.5) + s12e7.y), ((s12d8 - 0.5) + s12e7.z), s12dd));
}
}
else
{
if ((s1225 == 6))
{
float3 s12ec = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s12ed = f_tinta(0.0);
float s12ee = ((s12ec.y * 0.949999988) + ((s12ec.x - 0.5) * 1.5));
bool s151d = (s1229 < 14.0);
if (s151d)
{
(s151d = (s12ee < 0.340000004));
}
if (s151d)
{
discard;
}
{
float s12ef = f_grezza(56.0).w;
bool s151e = (s12ef > 0.200000003);
if (s151e)
{
(s151e = (s12ef < 0.5));
}
if (s151e)
{
float s151f = {0};
if ((s12ef > 0.349999994))
{
(s151f = 1.24000001);
}
else
{
(s151f = 1.0);
}
float s12f0 = s151f;
float s12f1 = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s12f0));
if ((abs((_uvRest.y - s12f1)) < (0.0329999998 * s12f0)))
{
discard;
}
}
bool s1520 = (s12ef > 0.5);
if (s1520)
{
float s1521 = {0};
if ((s12ef > 0.899999976))
{
(s1521 = 1.64999998);
}
else
{
(s1521 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s1520 = (_uvRest.y > s1521));
}
if (s1520)
{
discard;
}
}
{
float s12f2 = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s12f3 = ((f_onde(vec2_ctor((s12f2 * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s12f2 * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s12ec.x = lerp(s12ec.x, clamp(((s12ec.x * 0.550000012) + (s12f3 * 0.550000012)), 0.0, 1.0), s122a));
}
(s1228 = ((s12ed.xyz * ((0.200000003 + ((1.54999995 * s12ec.x) * s12ec.x)) + (0.150000006 * s12ec.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(scf1 = lerp(0.620000005, 0.460000008, s12ec.x));
(scf4 = 0.349999994);
(scf6 = ((s12ec.x * 0.00219999999) * s122a));
(scf3 *= (0.449999988 + (0.550000012 * s12ec.x)));
}
else
{
float3 s12f4 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s1224, 7)))).xyz;
float4 s12f5 = f_tinta(0.0);
if (s1226)
{
float3 s12f6 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s12f5 = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s12f7 = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s12f5.xyz = lerp(s12f5.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s12f6 - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s12f7)), smoothstep(1.04999995, 0.850000024, (length(((s12f6 - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s12f7)))));
(s12f5.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s12f6 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s1228 = s12f5.xyz);
(scf1 = s12f5.w);
bool s12f8 = (s1224 < 6);
bool s1522 = s122f;
if (s1522)
{
(s1522 = (s1224 < 2));
}
if (s1522)
{
(s12f4.y = 0.0);
}
float s1523 = {0};
if ((s1225 == 15))
{
(s1523 = 0.620000005);
}
else
{
(s1523 = 1.0);
}
(scf0 = s1523);
float4 s12f9 = f_tinta(1.0);
float4 s12fa = f_tinta(2.0);
float4 s12fb = f_tinta(3.0);
if ((s1225 == 2))
{
bool s1524 = (s1224 == 2);
if (s1524)
{
(s1524 = (_uvUvp.y > 0.977999985));
}
bool s12fc = s1524;
bool s1526 = (s1224 == 2);
if (s1526)
{
(s1526 = (_uvUvp.y > 0.644999981));
}
bool s1525 = s1526;
if (s1525)
{
(s1525 = (!s12fc));
}
bool s12fd = s1525;
float s12fe = abs(_uvRest.x);
float2 s1527 = {0, 0};
if ((s1224 == 2))
{
float2 s1528 = {0, 0};
if (s12fd)
{
(s1528 = vec2_ctor((atan_emu((((s12fe + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), lerp((_uvRest.y * 11.0), (((_uvRest.y - s12fe) * 7.5999999) + 6.21000004), smoothstep(0.170000002, 0.25999999, s12fe))));
}
else
{
(s1528 = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s1527 = s1528);
}
else
{
(s1527 = (_uvRest.xy * 11.0));
}
float2 s12ff = s1527;
bool s1529 = s12fc;
if (s1529)
{
(s1529 = (_uvUvp.x > 0.119999997));
}
if (s1529)
{
(s12ff += float2(0.310000002, 0.430000007));
}
float2 s1300 = frac(s12ff);
float2 s1301 = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s1300) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s1300));
float2 s1302 = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s1300) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s1300));
float s1303 = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s122b.x + s122b.y) * 0.219999999))))), s122a);
(s1228 = lerp(s1228, s12f9.xyz, ((0.5 * s1301.x) * s1303)));
(s1228 = lerp(s1228, s12f9.xyz, ((0.5 * s1301.y) * (1.79999995 - s1303))));
(s1228 = lerp(s1228, s12fa.xyz, (0.600000024 * max(s1302.x, s1302.y))));
}
else
{
if ((s1225 == 3))
{
bool s152a = (s1224 == 2);
if (s152a)
{
(s152a = (_uvUvp.y > 0.644999981));
}
bool s1304 = s152a;
float s1305 = abs(_uvRest.x);
float s1306 = ((((s1305 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s152b = {0};
if (s1304)
{
(s152b = lerp(_uvRest.y, (1.42999995 - s1306), smoothstep(0.0, 0.075000003, (s1306 + 0.0120000001))));
}
else
{
(s152b = _uvRest.y);
}
float s1307 = s152b;
float s1308 = (atan_emu((((s1305 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s1306 * 0.149000004))) * 0.636600018);
float s1309 = step(abs((s1307 - 1.34000003)), 0.0549999997);
float s130a = (step(abs((s1307 - 1.26199996)), 0.00999999978) + step(abs((s1307 - 1.41799998)), 0.00999999978));
float s152c = {0};
if (s1304)
{
(s152c = (s1308 + 0.5));
}
else
{
(s152c = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s130b = vec2_ctor(s152c, (((s1307 - 1.34000003) / 0.109999999) + 0.5));
float s130c = (s1309 * f_norve(s130b));
(s130c = max(s130c, (s130a * step(0.5, frac(((s130b.x * 6.0) + (step(0.5, frac((s1307 * 100.0))) * 0.5)))))));
float s152d = {0};
if (s1304)
{
(s152d = (s1308 * 3.0));
}
else
{
(s152d = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s130d = (((1.0 - s1309) * step(length((frac(vec2_ctor(s152d, (s1307 * 24.0))) - 0.5)), 0.109999999)) * step(s1307, 1.24000001));
(s1228 = lerp(s1228, s12f9.xyz, clamp((s130c + s130d), 0.0, 1.0)));
(s1228 = lerp(s1228, s12fa.xyz, (s130a * (1.0 - s130c))));
}
else
{
if ((s1225 == 4))
{
float s130e = (_uvRest.y + (_uvRest.x * 0.550000012));
float s130f = frac(((s130e * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s152e = {0, 0, 0};
if ((s130f < 0.300000012))
{
(s152e = s12f5.xyz);
}
else
{
float3 s152f = {0, 0, 0};
if ((s130f < 0.5))
{
(s152f = s12f9.xyz);
}
else
{
float3 s1530 = {0, 0, 0};
if ((s130f < 0.620000005))
{
(s1530 = s12fa.xyz);
}
else
{
float3 s1531 = {0, 0, 0};
if ((s130f < 0.800000012))
{
(s1531 = s12fb.xyz);
}
else
{
(s1531 = s12f5.xyz);
}
(s1530 = s1531);
}
(s152f = s1530);
}
(s152e = s152f);
}
(s1228 = s152e);
float s1310 = (step(0.800000012, s130f) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s1228 = lerp(s1228, s12fa.xyz, s1310));
}
else
{
if ((s1225 == 12))
{
float2 s1311 = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s1312 = floor(s1311);
float2 s1313 = ((frac(s1311) - 0.5) - ((vec2_ctor(f_caso(s1312), f_caso((s1312 + 9.0))) - 0.5) * 0.5));
float s1314 = length(s1313);
float s1315 = atan_emu(s1313.y, s1313.x);
float s1316 = smoothstep(0.0199999996, -0.0199999996, ((s1314 - 0.200000003) - (0.0599999987 * cos((s1315 * 5.0)))));
(s1228 = lerp(s1228, s12fa.xyz, (s1316 * 0.899999976)));
(s1228 = lerp(s1228, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s1314)));
}
else
{
if ((s1225 == 13))
{
float2 s1317 = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s1318 = ((f_onde(s1317) * 0.699999988) + (f_onde((s1317 * 2.29999995)) * 0.300000012));
(s1228 = lerp(s1228, s12f9.xyz, smoothstep(0.5, 0.519999981, s1318)));
}
else
{
if ((s1225 == 14))
{
float2 s1319 = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s131a = floor(s1319);
float2 s131b = (frac(s1319) - 0.5);
float s131c = length((s131b + ((vec2_ctor(f_caso(s131a), f_caso((s131a + 3.0))) - 0.5) * 0.400000006)));
(s1228 = lerp(s1228, s12f9.xyz, ((smoothstep(0.400000006, 0.340000004, s131c) * smoothstep(0.159999996, 0.219999999, s131c)) * step(0.25, (f_caso((s131a + 5.0)) + (0.300000012 * sin((atan_emu(s131b.y, s131b.x) * 3.0))))))));
(s1228 = lerp(s1228, ((s12fa.xyz * 0.600000024) + (s1228 * 0.300000012)), smoothstep(0.200000003, 0.140000001, s131c)));
}
else
{
if ((s1225 == 16))
{
(s1228 = lerp(s1228, s12f9.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s1532 = s12f8;
if (s1532)
{
(s1532 = (s1225 != 5));
}
if (s1532)
{
bool s131d = (s1224 == 5);
bool s131e = (s1224 == 2);
bool s1536 = (!s131e);
if (s1536)
{
(s1536 = (!s131d));
}
bool s1535 = s1536;
if (s1535)
{
(s1535 = (s1225 != 4));
}
bool s1534 = s1535;
if (s1534)
{
(s1534 = (s1225 != 13));
}
bool s1533 = s1534;
if (s1533)
{
(s1533 = (s1225 != 14));
}
if (s1533)
{
(s1228 = lerp(s1228, s12f9.xyz, smoothstep(0.400000006, 0.600000024, s12f4.x)));
}
if (s131d)
{
(s1078 = f_dirndl(s1228, s12f9.xyz, s12fb.xyz, s122a));
if ((_uvRest.y > 0.99000001))
{
(scf5.xy = lerp(scf5.xy, float2(0.5, 0.5), 0.800000012));
(scf3 = lerp(scf3, 1.0, 0.699999988));
}
}
else
{
if ((!s131e))
{
(s1228 = lerp(s1228, s12fa.xyz, smoothstep(0.400000006, 0.600000024, s12f4.y)));
}
}
bool s153a = s131e;
if (s153a)
{
(s153a = (_uvUvp.y < 0.977999985));
}
bool s1539 = s153a;
if (s1539)
{
(s1539 = (s12fb.w > 0.0199999996));
}
bool s1538 = s1539;
if (s1538)
{
(s1538 = (_uvRest.y < 1.53999996));
}
bool s1537 = s1538;
if (s1537)
{
(s1537 = (abs(_uvRest.x) < 0.170000002));
}
if (s1537)
{
float s131f = abs(_uvRest.x);
float s153b = {0};
if ((_uvRest.z > 0.0))
{
(s153b = 0.0879999995);
}
else
{
(s153b = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s1320 = s153b;
float s1321 = max((fwidth(s131f) * exp2(_uuScarto)), 0.00039999999);
float s1322 = smoothstep((0.0175000001 + s1321), (0.0175000001 - s1321), abs((s131f - s1320)));
float s1323 = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s1322 = max(s1322, (smoothstep((0.0189999994 + s1323), (0.0189999994 - s1323), abs((_uvRest.y - 1.28499997))) * step(s131f, 0.0879999995))));
}
float s1324 = (((smoothstep(0.0144999996, 0.0135000004, abs((s131f - s1320))) * smoothstep(0.0115, 0.0125000002, abs((s131f - s1320)))) * s122a) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s1228 = lerp(s1228, ((s12fb.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s1324))), s1322));
(scf1 = lerp(scf1, 0.5, s1322));
(scf6 += (s1322 * 0.00159999996));
}
else
{
bool s153d = s131e;
if (s153d)
{
(s153d = (s1225 == 2));
}
bool s153c = s153d;
if (s153c)
{
(s153c = (s12f4.y > 0.5));
}
if (s153c)
{
(s1228 *= 0.800000012);
}
}
bool s153e = (s1224 == 1);
if (s153e)
{
(s153e = (s12f4.z > 0.5));
}
if (s153e)
{
(s1228 = (s12f9.xyz * 0.699999988));
}
}
bool s1540 = (s1225 == 1);
if ((!s1540))
{
(s1540 = (s1225 == 3));
}
bool s153f = s1540;
if ((!s153f))
{
bool s1543 = (s1224 == 7);
if (s1543)
{
(s1543 = (s1225 == 0));
}
bool s1542 = s1543;
if (s1542)
{
(s1542 = (_uvChi.x > 34.5));
}
bool s1541 = s1542;
if (s1541)
{
(s1541 = (_uvChi.x < 39.5));
}
(s153f = s1541);
}
if (s153f)
{
float2 s1325 = (s122b * float2(0.200000003, 0.239999995));
float s1326 = abs((frac(s1325.x) - 0.5));
float s1327 = (sqrt(max(0.0, (0.25 - (s1326 * s1326)))) * (0.699999988 + (0.300000012 * sin(((s1325.y + (s1326 * 1.39999998)) * 6.28299999)))));
(scf6 = (((s1327 * 0.00159999996) * s122a) * step(float_ctor_int(s1224), 6.0)));
(s1228 *= lerp(1.0, (0.720000029 + (0.620000005 * s1327)), s122a));
(scf1 = 0.920000017);
(scf4 = 0.550000012);
}
else
{
if ((s1225 == 5))
{
float s1328 = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s1329 = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s1224 < 6))
{
(s1228 = lerp(s1228, s12f9.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s1224), 2.0))));
}
(s1228 *= lerp(0.949999988, ((0.5 + (0.550000012 * s1328)) + (0.349999994 * s1329)), ((s122a * 0.600000024) + 0.400000006)));
(scf6 = (((s1328 * 0.00200000009) + (s1329 * 0.00300000003)) * s122a));
(scf1 = 0.970000029);
(scf4 = 1.0);
(scf5.xy = lerp(scf5.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s1225 == 11))
{
float s132a = ((f_onde((s122b * 0.159999996)) * 0.600000024) + (f_onde((s122b * 0.449999988)) * 0.400000006));
(s1228 *= (0.75 + (0.400000006 * s132a)));
(scf6 = ((s132a * 0.000600000028) * s122a));
(scf1 = (0.620000005 + (0.200000003 * s132a)));
float s1544 = {0};
if ((s1224 == 4))
{
(s1544 = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s1544 = 0.0);
}
float s132b = s1544;
(s1228 *= (1.0 + (0.0 * s132b)));
bool s1545 = (s1224 == 4);
if (s1545)
{
(s1545 = (_uvChi.x == 20.0));
}
if (s1545)
{
f_cuoioGente(s1228, max((fwidth(s122b.x) * exp2(_uuScarto)), (fwidth(s122b.y) * exp2(_uuScarto))), s122a);
}
}
else
{
if ((s1225 == 17))
{
(scf1 = 0.949999988);
(scf4 = 0.5);
float s132c = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s1228 *= (0.879999995 + (0.200000003 * s132c)));
(scf6 = ((s132c * 0.00039999999) * s122a));
}
else
{
float4 s132d = f_grezza(59.0);
float s132e = {0};
float s132f = step(0.5, s132d.z);
float s1330 = max((fwidth(s122b.x) * exp2(_uuScarto)), (fwidth(s122b.y) * exp2(_uuScarto)));
float s1331 = (1.0 - smoothstep(0.280000001, 0.75, s1330));
float s1332 = (1.0 - smoothstep(1.20000005, 4.0, s1330));
float s1333 = f_onde((s122b * 0.0350000001));
float s1334 = ((f_onde((s122b * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s122b * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s1335 = (1.0 - (abs(((f_onde(((s122b * 0.061999999) + 3.0)) + (0.5 * f_onde((s122b * 0.150000006)))) - 0.75)) * 1.60000002));
float s1336 = sin(((s122b.x + s122b.y) * 3.5999999));
float s1337 = max(smoothstep(0.419999987, 0.469999999, abs((frac((s122b.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s122b.y / 6.0)) - 0.5))));
if ((s1225 == 15))
{
(scf6 = ((((0.000479999988 * s1335) * s1332) + (0.000300000014 * f_onde((s122b * 0.219999999)))) * s122a));
(scf1 = (0.620000005 + (0.119999997 * (s1334 - 0.5))));
(scf4 = 0.119999997);
(s132e = (((0.899999976 + (0.159999996 * s1333)) * (1.0 + ((s1336 * 0.0700000003) * s1331))) * lerp(1.0, (0.899999976 + (0.200000003 * s1334)), s1332)));
}
else
{
(scf6 = ((((lerp((s1336 * 5.99999985e-05), (s1337 * 9.99999975e-05), s132f) * s1331) + ((lerp(0.000220000002, 0.000620000006, s132f) * s1335) * s1332)) + (0.000549999997 * f_onde((s122b * float2(0.0500000007, 0.0340000018))))) * s122a));
(s132e = (((0.899999976 + (0.159999996 * s1333)) * lerp(1.0, (0.800000012 + (0.400000006 * s1334)), (s1332 * 0.800000012))) * (1.0 + (lerp((s1336 * 0.100000001), ((-s1337) * 0.129999995), s132f) * s1331))));
(scf1 = clamp((max(scf1, lerp(0.819999993, 0.699999988, s132f)) + (0.100000001 * (s1334 - 0.5))), 0.600000024, 0.949999988));
(scf4 = lerp(0.300000012, 0.100000001, s132f));
}
bool s1547 = (s1224 < 2);
if (s1547)
{
(s1547 = (_uvChi.x == 15.0));
}
bool s1546 = s1547;
if (s1546)
{
bool s1548 = (s1225 == 0);
if ((!s1548))
{
(s1548 = (s1225 == 15));
}
(s1546 = s1548);
}
if (s1546)
{
f_giaccaNeve_int(s1228, s12f5.xyz, s12f9.xyz, s12fb.xyz, (int_ctor(((s132d.w * 255.0) + 0.5)) - 1), (s1225 == 15), (s132f > 0.5), s1330, s122a, s1334, s1335, smoothstep(0.400000006, 0.600000024, s12f4.y));
}
bool s154a = (s1224 == 2);
if (s154a)
{
(s154a = (_uvChi.x == 15.0));
}
bool s1549 = s154a;
if (s1549)
{
bool s154b = (s1225 == 0);
if ((!s154b))
{
(s154b = (s1225 == 2));
}
(s1549 = s154b);
}
if (s1549)
{
float4 s1338 = f_grezza(19.0);
int s1339 = int_ctor(((s1338.w * 255.0) + 0.5));
if ((_uvUvp.y > 0.977999985))
{
f_collettoGente(s1228, (_uvUvp.x > 0.5), s1330, s122a);
}
else
{
bool s154c = (s1339 > 0);
if (s154c)
{
(s154c = (s1339 < 4));
}
if (s154c)
{
f_camiciaGente_int(s1228, f_lin_float4(s1338), s1339, s1330, s122a, (s12fb.w > 0.0199999996));
}
}
}
bool s154e = (s1224 == 3);
if (s154e)
{
(s154e = (_uvChi.x == 25.0));
}
bool s154d = s154e;
if (s154d)
{
bool s1550 = (s1225 == 0);
if ((!s1550))
{
(s1550 = (s1225 == 4));
}
bool s154f = s1550;
if ((!s154f))
{
(s154f = (s1225 == 19));
}
(s154d = s154f);
}
if (s154d)
{
float4 s133a = f_grezza(29.0);
int s1551 = {0};
if ((s1225 == 0))
{
(s1551 = (int_ctor(((s133a.w * 255.0) + 0.5)) - 1));
}
else
{
(s1551 = -1);
}
int s133b = s1551;
if ((s133b < 7))
{
f_calzoniNeve_int(s1228, s12f5.xyz, f_lin_float4(s133a), s133b, s1330, s122a, s1334);
}
}
(s1228 *= s132e);
}
}
}
}
if (s1226)
{
float3 s133c = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s133d = length(((s133c - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s133e = length(((s133c - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s133f = max((abs((s133c.x - 0.00899999961)) / 0.00850000046), max((abs((s133c.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s133c.z) / 0.00100000005)));
bool s1552 = (s133d < 1.0);
if ((!s1552))
{
(s1552 = (s133e < 1.0));
}
if (s1552)
{
(s1228 = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s1553 = {0};
if ((s133d < 1.0))
{
(s1553 = 0.0599999987);
}
else
{
(s1553 = 0.319999993);
}
(scf1 = s1553);
(scf6 = 0.0);
(scf4 = 0.0);
}
else
{
if ((s133f < 1.0))
{
(s1228 = f_lin_float4(f_grezza(39.0)));
(scf1 = 0.300000012);
(scf6 = 0.0);
(scf4 = 0.0);
}
}
}
if ((s1224 == 5))
{
(scf6 += s1078);
}
bool s1554 = s122e;
if (s1554)
{
(s1554 = (_uvCav > -5.0));
}
if (s1554)
{
float s1555 = {0};
if ((_uvChi.x > 45.5))
{
(s1555 = 0.400000006);
}
else
{
(s1555 = 1.0);
}
float s1340 = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s1555, _uvCopre.z);
(scf3 *= lerp(0.349999994, 1.0, s1340));
(s1228 *= lerp(0.550000012, 1.0, s1340));
}
bool s1556 = s122e;
if (s1556)
{
(s1556 = (s122a > 0.00999999978));
}
if (s1556)
{
(scf6 += f_cappuccio(s1228, (_uvChi.x - 45.0), (s1225 == 15), s122a));
}
bool s155a = (_uvChi.x >= 15.0);
if (s155a)
{
(s155a = (_uvChi.x <= 25.0));
}
bool s1559 = s155a;
if ((!s1559))
{
(s1559 = (_uvChi.x == 45.0));
}
bool s1558 = s1559;
if (s1558)
{
(s1558 = (s1224 < 6));
}
bool s1557 = s1558;
if (s1557)
{
(s1557 = (s1225 != 5));
}
if (s1557)
{
float s155b = {0};
if ((_uvChi.x == 25.0))
{
(s155b = 0.850000024);
}
else
{
(s155b = 0.800000012);
}
float s1341 = s155b;
float s155c = {0};
if ((s1225 == 15))
{
(s155c = 0.720000029);
}
else
{
(s155c = s1341);
}
(scf1 = max(scf1, s155c));
}
if ((s1225 == 19))
{
float3 s1342 = (s12fa.xyz * (0.879999995 + (0.219999999 * f_onde((s122b * 0.5)))));
float s1343 = abs(_uvRest.x);
float s1344 = _uvRest.y;
bool s155d = (s1224 != 13);
if (s155d)
{
(s155d = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) == 28));
}
if (s155d)
{
(s1228 = f_mimeticaGente(s1228, s12f9.xyz));
}
bool s155e = (s1224 == 0);
if (s155e)
{
(s155e = (_uvCav < 1.01999998));
}
if (s155e)
{
bool s1345 = (_uvUvp.y > 0.644999981);
bool s155f = (_uvRest.z > 0.0);
if (s155f)
{
(s155f = (!s1345));
}
bool s1346 = s155f;
float s1347 = ((((s1343 - 0.209999993) * 0.694999993) - ((s1344 - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s1560 = {0};
if (s1345)
{
(s1560 = (0.075000003 - s1347));
}
else
{
(s1560 = -1.0);
}
float s1348 = s1560;
float s1561 = {0};
if (s1345)
{
(s1561 = abs((s1347 - 0.204999998)));
}
else
{
(s1561 = abs((s1344 - 1.27499998)));
}
float s1349 = s1561;
float s134a = max((fwidth(s1348) * exp2(_uuScarto)), 0.000300000014);
float s134b = max((fwidth(s1349) * exp2(_uuScarto)), 0.000300000014);
(s1228 = lerp(s1228, (s12f9.xyz * (0.899999976 + (0.159999996 * f_onde((s122b * 0.0350000001))))), smoothstep((-s134a), s134a, s1348)));
bool s1562 = (!s1345);
if (s1562)
{
(s1562 = (s1344 < 1.24000001));
}
if (s1562)
{
float s134c = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s1228 = lerp(s1228, s12f9.xyz, (smoothstep(s134a, (-s134a), s134c) * step(0.100000001, s1343))));
}
(s1228 = lerp(s1228, s1342, smoothstep((0.00319999992 + s134a), (0.00319999992 - s134a), abs(s1348))));
(scf6 += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s1348))) * s122a));
(s1228 = lerp(s1228, s1342, smoothstep((0.0199999996 + s134b), (0.0199999996 - s134b), s1349)));
float s134d = smoothstep((0.00499999989 + s134b), (0.00499999989 - s134b), abs((s1349 - 0.0274999999)));
(s1228 = lerp(s1228, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s122b.x + s122b.y) * 0.5)))))), s134d));
(scf1 = lerp(scf1, 0.340000004, s134d));
(scf0 *= (1.0 - s134d));
(scf4 *= (1.0 - s134d));
float s134e = abs((s1349 - 0.0170000009));
float s134f = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s134b), s134e));
float s1350 = (1.0 - smoothstep(0.000699999975, 0.00300000003, s134b));
float s1351 = ((s134f * s1350) * step(0.370000005, frac((s122b.x / 3.79999995))));
(scf6 += (((0.000520000001 * s1351) - (0.000300000014 * s134f)) * s122a));
(s1228 = ((s1228 * (1.0 - ((0.319999993 * s134f) * s1350))) + (s1351 * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s1346)
{
float2 s1352 = vec2_ctor((s1343 - 0.112000003), (s1344 - 1.21200001));
float2 s1353 = (abs(s1352) - float2(0.0460000001, 0.0209999997));
float2 s1354 = (abs(vec2_ctor((s1343 - 0.118000001), (s1344 - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s1355 = min(abs(max(s1353.x, s1353.y)), abs(max(s1354.x, s1354.y)));
float s1356 = min(max(s1353.x, s1353.y), max(s1354.x, s1354.y));
(s1228 *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s1355))));
(scf6 += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s1356)) * s122a));
(s1228 = lerp(s1228, ((s1228 * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s1356 + 0.00449999981))) * step(0.400000006, frac(((s122b.x + s122b.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max((fwidth(s122b.x) * exp2(_uuScarto)), (fwidth(s122b.y) * exp2(_uuScarto))))))));
float2 s1357 = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s1358 = max(abs(s1357.x), abs(s1357.y));
float s1359 = max((fwidth(s1357.x) * exp2(_uuScarto)), (fwidth(s1357.y) * exp2(_uuScarto)));
if ((s1358 < 1.10000002))
{
int s135a = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s135b = (s12f9.xyz * 0.600000024);
float s135c = (((s1357.y - 0.620000005) + (abs(s1357.x) * 0.419999987)) / -0.340000004);
float s135d = (((step(0.0, s135c) * step(s135c, float_ctor_int(s135a))) * step(abs(s1357.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s135c) - 0.419999987))));
(s135b = lerp(s135b, float3(0.74000001, 0.75, 0.769999981), s135d));
(s135b = lerp(s135b, s1342, smoothstep((0.860000014 - s1359), 0.860000014, s1358)));
(s1228 = lerp(s1228, s135b, smoothstep((1.0 + s1359), (1.0 - s1359), s1358)));
(scf6 += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s1358)) * s122a));
}
}
bool s1563 = s1345;
if (s1563)
{
(s1563 = ((((s1343 - 0.209999993) * 0.703000009) + ((s1344 - 1.42799997) * 0.694999993)) > 0.0));
}
if (s1563)
{
float2 s135e = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s1347)), float2(0.0, -0.129999995), 0.519999981);
float s135f = smoothstep(0.25, 0.75, s135e.x);
(s1228 = lerp(s1228, float3(0.779999971, 0.790000021, 0.800000012), s135f));
(s1228 = lerp(s1228, s1342, (smoothstep(0.25, 0.75, s135e.y) * (1.0 - s135f))));
}
}
else
{
bool s1564 = (s1224 == 3);
if (s1564)
{
(s1564 = (_uvCav < 1.01999998));
}
if (s1564)
{
float s1360 = abs((_uvRest.z + 0.0120000001));
float s1361 = max((fwidth(s1360) * exp2(_uuScarto)), 0.000300000014);
float s1362 = (smoothstep(0.0219999999, 0.0, (abs((s1344 - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s1228 = lerp(s1228, (s12f9.xyz * 0.800000012), (s1362 * 0.800000012)));
(s1228 = lerp(s1228, s1342, (smoothstep((0.0209999997 + s1361), (0.0209999997 - s1361), s1360) * step(0.129999995, s1343))));
}
}
bool s1566 = (s1224 == 0);
if ((!s1566))
{
(s1566 = (s1224 == 3));
}
bool s1565 = s1566;
if (s1565)
{
(s1565 = (_uvCav < 1.01999998));
}
if (s1565)
{
f_divisaGente_int(s1228, s1224, max((fwidth(s122b.x) * exp2(_uuScarto)), (fwidth(s122b.y) * exp2(_uuScarto))), s122a);
}
}
bool s1569 = (s1224 == 0);
if ((!s1569))
{
(s1569 = (s1224 == 1));
}
bool s1568 = s1569;
if ((!s1568))
{
(s1568 = (s1224 == 3));
}
bool s1567 = s1568;
if (s1567)
{
bool s156b = (s1225 == 0);
if ((!s156b))
{
(s156b = (s1225 == 15));
}
bool s156a = s156b;
if ((!s156a))
{
(s156a = (s1225 == 19));
}
(s1567 = s156a);
}
if (s1567)
{
int4 s1363 = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s1363.x > 0))
{
int s1364 = (s1363.x - 1);
float2 s1365 = {0.0, 0.0};
float s1366 = step(0.0, _uvRest.z);
float s1367 = abs(_uvRest.x);
if ((s1225 != 19))
{
if ((s1224 < 3))
{
float2 s156c = {0, 0};
if ((s1367 > 0.234999999))
{
(s156c = float2(0.0, 0.0));
}
else
{
float2 s156d = {0, 0};
if ((s1366 > 0.5))
{
float s156e = {0};
if ((s1225 == 15))
{
(s156e = 1.37600005);
}
else
{
(s156e = 1.35099995);
}
(s156d = f_scritta_int(s1364, _uvRest.xy, vec2_ctor(0.0790000036, s156e), 0.115999997));
}
else
{
float2 s156f = {0, 0};
if ((s1363.y > 0))
{
float2 s1570 = {0, 0};
if ((s1363.y > 2))
{
(s1570 = float2(0.0, 1.36000001));
}
else
{
float2 s1571 = {0, 0};
if ((s1363.y > 1))
{
(s1571 = float2(0.0, 1.20500004));
}
else
{
(s1571 = float2(0.0, 1.41499996));
}
(s1570 = s1571);
}
float s1572 = {0};
if ((s1363.y > 2))
{
(s1572 = 0.400000006);
}
else
{
(s1572 = 0.239999995);
}
(s156f = f_scritta_int(s1364, vec2_ctor((-_uvRest.x), _uvRest.y), s1570, s1572));
}
else
{
(s156f = float2(0.0, 0.0));
}
(s156d = s156f);
}
(s156c = s156d);
}
(s1365 = s156c);
}
else
{
if ((s1366 > 0.5))
{
(s1365 = f_scritta_int(s1364, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s1224 == 0))
{
float2 s1573 = {0, 0};
if ((s1367 > 0.234999999))
{
(s1573 = float2(0.0, 0.0));
}
else
{
float2 s1574 = {0, 0};
if ((s1366 > 0.5))
{
(s1574 = f_scritta_int(s1364, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s1574 = f_scritta_int(s1364, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s1573 = s1574);
}
(s1365 = s1573);
}
}
float s1575 = {0};
if ((s1224 < 2))
{
(s1575 = smoothstep(0.400000006, 0.600000024, s12f4.x));
}
else
{
(s1575 = 0.0);
}
float s1368 = dot(lerp(s12f5.xyz, s12f9.xyz, s1575), float3(0.300000012, 0.550000012, 0.150000006));
float3 s1576 = {0, 0, 0};
bool s1577 = (s1225 == 19);
if ((!s1577))
{
(s1577 = (s1368 < 0.219999999));
}
if (s1577)
{
(s1576 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s1576 = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s1369 = s1576;
float s136a = smoothstep(0.25, 0.75, s1365.x);
(s1228 = lerp(s1228, s1369, s136a));
float3 s1578 = {0, 0, 0};
if ((s1225 == 19))
{
(s1578 = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s1578 = s1369);
}
(s1228 = lerp(s1228, s1578, (smoothstep(0.25, 0.75, s1365.y) * (1.0 - s136a))));
(scf1 = lerp(scf1, 0.419999987, s136a));
(scf0 *= (1.0 - (0.649999976 * s136a)));
(scf6 += ((s136a * 0.000300000014) * s122a));
}
}
if (s122f)
{
float s136b = clamp(_uvCav, 0.0, 1.0);
float s136c = clamp((-_uvCav), 0.0, 1.0);
float s136d = dot(s1228, float3(0.300000012, 0.550000012, 0.150000006));
(s1228 = lerp(s1228, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s136d), s1228, 1.03999996)) * 0.699999988), (s136b * 0.75)));
(s1228 = lerp(s1228, ((lerp(vec3_ctor(s136d), s1228, 0.860000014) * 1.13) + 0.00600000005), (s136c * 0.699999988)));
(scf3 *= (1.0 - (0.449999988 * s136b)));
bool s1579 = (s1224 == 0);
if ((!s1579))
{
(s1579 = (s1224 == 3));
}
if (s1579)
{
float2 s157a = {0, 0};
if ((s1224 == 0))
{
(s157a = float2(57.0, 1222.0));
}
else
{
(s157a = float2(52.0, -99.0));
}
float2 s136e = s157a;
float s136f = min(min(abs((s122b.y - s136e.x)), abs(((s122b.y - s136e.x) - 5.0))), min(abs((s122b.y - s136e.y)), abs(((s122b.y - s136e.y) + 5.0))));
float s1370 = max((fwidth(s122b.y) * exp2(_uuScarto)), 0.00100000005);
float s1371 = ((smoothstep((0.75 + (s1370 * 0.5)), 0.349999994, s136f) * step(0.360000014, frac((s122b.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s1370, (fwidth(s122b.x) * exp2(_uuScarto))))));
(s1228 = lerp(s1228, ((s1228 * 1.5) + 0.0199999996), (s1371 * 0.800000012)));
(scf6 -= ((smoothstep(2.4000001, 0.400000006, s136f) * 0.000349999988) * s122a));
}
if ((_uvCav > 1.04999995))
{
(s1228 = lerp(s1228, ((lerp(vec3_ctor(s136d), s1228, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(scf1 = 0.699999988);
}
}
(s12f8 = true);
}
}
}
}
}
}
}
bool s157c = (s1224 == 13);
if (s157c)
{
(s157c = (_uvChi.x > 24.5));
}
bool s157b = s157c;
if (s157b)
{
(s157b = (_uvChi.x < 28.5));
}
bool s1372 = s157b;
bool s157d = (s1225 != 5);
if (s157d)
{
bool s157f = s1227;
if (s157f)
{
(s157f = (s1224 < 6));
}
bool s157e = s157f;
if ((!s157e))
{
bool s1581 = s1372;
if (s1581)
{
(s1581 = (scf2 < 0.100000001));
}
bool s1580 = s1581;
if (s1580)
{
(s1580 = (s1225 != 20));
}
(s157e = s1580);
}
(s157d = s157e);
}
if (s157d)
{
float s1373 = (1.0 - smoothstep(20.0, 38.0, s1229));
if ((s1373 > 0.00999999978))
{
int s1582 = {0};
if (s1372)
{
(s1582 = 3);
}
else
{
(s1582 = s1224);
}
float s1583 = {0};
if (s1372)
{
(s1583 = 1.0);
}
else
{
float s1584 = {0};
if ((s1225 == 15))
{
(s1584 = 1.79999995);
}
else
{
float s1585 = {0};
if ((s1224 == 2))
{
(s1585 = 1.39999998);
}
else
{
(s1585 = 1.0);
}
(s1584 = s1585);
}
(s1583 = s1584);
}
float s1374 = f_viva_int(s1582, s1583);
(scf6 += (s1374 * s1373));
float s1586 = {0};
if (s1372)
{
(s1586 = clamp((((-s1374) * s1373) * 170.0), 0.0, 1.0));
}
else
{
(s1586 = (clamp(((-s1374) * 170.0), 0.0, 1.0) * s1373));
}
float s1375 = s1586;
(s1228 *= (1.0 - (0.300000012 * s1375)));
(scf3 *= (1.0 - (0.400000006 * s1375)));
}
}
bool s1588 = s1227;
if (s1588)
{
(s1588 = (s1224 < 6));
}
bool s1587 = s1588;
if (s1587)
{
(s1587 = (s1224 != 2));
}
if (s1587)
{
float s1376 = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s1228 = lerp(s1228, ((s1228 * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s1376 * (0.349999994 + (0.400000006 * f_onde((s122b * 0.0299999993)))))));
}
bool s158e = (_uvChi.x > 14.5);
if (s158e)
{
(s158e = (_uvChi.x < 29.5));
}
bool s158d = s158e;
if ((!s158d))
{
bool s158f = (_uvChi.x > 44.5);
if (s158f)
{
(s158f = (_uvChi.x < 49.5));
}
(s158d = s158f);
}
bool s158c = s158d;
if (s158c)
{
(s158c = (scf2 < 0.100000001));
}
bool s158b = s158c;
if (s158b)
{
bool s1591 = (s1224 < 6);
if ((!s1591))
{
(s1591 = (s1224 == 13));
}
bool s1590 = s1591;
if ((!s1590))
{
(s1590 = (s1224 == 7));
}
(s158b = s1590);
}
bool s158a = s158b;
if (s158a)
{
(s158a = (s1225 != 5));
}
bool s1589 = s158a;
if (s1589)
{
(s1589 = (s1225 != 20));
}
if (s1589)
{
bool s1377 = ((s1224 == 3) || s1372);
float s1378 = (1.0 - smoothstep(20.0, 38.0, s1229));
bool s1592 = s1377;
if (s1592)
{
(s1592 = (!s122f));
}
if (s1592)
{
float s1379 = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s137a = vec2_ctor(((0.0879999995 + (0.0289999992 * s1379)) - abs(_uvRest.x)), _uvRest.z);
float s137b = (0.238999993 + (0.0670000017 * clamp((((s137a.x / (length(s137a) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s137c = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00079999998);
(s1228 = lerp(s1228, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s137b + s137c), (s137b - s137c), _uvRest.y) * smoothstep((0.152999997 - s137c), (0.152999997 + s137c), _uvRest.y))));
}
bool s1593 = (s1378 > 0.00999999978);
if (s1593)
{
bool s1594 = s1377;
if ((!s1594))
{
bool s1596 = (s1224 < 2);
if (s1596)
{
(s1596 = (s1225 == 0));
}
bool s1595 = s1596;
if (s1595)
{
(s1595 = (!s122f));
}
(s1594 = s1595);
}
(s1593 = s1594);
}
if (s1593)
{
float s1597 = {0};
if (s1377)
{
float s1598 = {0};
if (s122f)
{
(s1598 = 0.159999996);
}
else
{
float s1599 = {0};
if ((s1224 == 13))
{
(s1599 = 0.75);
}
else
{
(s1599 = 1.0);
}
(s1598 = s1599);
}
(s1597 = (f_cadeCalzone(_uvRest) * s1598));
}
else
{
(s1597 = f_cadeGiacca(_uvRest));
}
float s137d = (s1597 * s1378);
float s137e = clamp(((-s137d) * 200.0), 0.0, 1.0);
(scf6 += s137d);
(s1228 *= ((1.0 - (0.340000004 * s137e)) + (0.100000001 * clamp((s137d * 300.0), 0.0, 1.0))));
(scf3 *= (1.0 - (0.349999994 * s137e)));
}
bool s159a = s122f;
if (s159a)
{
(s159a = (_uvCav < 1.01999998));
}
if (s159a)
{
float s137f = max(s1228.x, max(s1228.y, s1228.z));
float s1380 = (1.0 - smoothstep(0.0399999991, 0.25999999, s137f));
(s1228 = ((s1228 * (1.0 + ((0.899999976 * s1380) * max(0.0, (-_uvCav))))) + ((s1380 * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(scf4 = lerp(scf4, max(scf4, 0.550000012), s1380));
}
if (s122d)
{
f_elastico(s1228);
}
(s1228 = f_telaVera(s1228));
}
bool s159b = (s1225 >= 7);
if (s159b)
{
(s159b = (s1225 <= 9));
}
if (s159b)
{
(s1228 = lerp(s1228, vec3_ctor(dot(s1228, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s159d = (_uvBianca > 0.00999999978);
if (s159d)
{
bool s159e = (s1225 >= 7);
if (s159e)
{
(s159e = (s1225 <= 9));
}
(s159d = (!s159e));
}
bool s159c = s159d;
if (s159c)
{
bool s159f = (_uvCopre.x > 0.5);
if (s159f)
{
bool s15a0 = (s1225 == 20);
if ((!s15a0))
{
(s15a0 = (s1225 == 6));
}
(s159f = s15a0);
}
(s159c = (!s159f));
}
if (s159c)
{
float3 s1381 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1382 = dot(normalize(_uvNormal), s1381);
float s1383 = smoothstep(0.119999997, 0.879999995, s1382);
float s1384 = (1.0 - smoothstep(10.0, 34.0, s1229));
float3 s15a1 = {0, 0, 0};
bool s15a2 = (_uvChi.x > 44.5);
if (s15a2)
{
(s15a2 = (_uvChi.x < 49.5));
}
if (s15a2)
{
(s15a1 = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s15a1 = _uvRest);
}
float3 s1385 = s15a1;
float s1386 = f_grumi(((s1385 * 30.0) + (_uvChi.y * 7.0)));
float s1387 = f_grumi(((s1385 * 85.0) + 3.0));
float s15a3 = {0};
if ((s1384 > 0.00999999978))
{
(s15a3 = f_grumi((s1385 * 420.0)));
}
else
{
(s15a3 = 0.5);
}
float s1388 = s15a3;
float s1389 = ((((_uvBianca * 1.54999995) * s1383) - 0.159999996) - (0.800000012 * ((s1386 * 0.579999983) + (s1387 * 0.419999987))));
float s138a = smoothstep(-0.0120000001, 0.0850000009, s1389);
float s15a4 = {0};
if ((s1384 < 0.00999999978))
{
(s15a4 = 0.0);
}
else
{
(s15a4 = ((max(f_fiocco(((s1385 * 95.0) + (s1387 * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s1382))), (0.800000012 * f_fiocco(((s1385 * 170.0) + s1386), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s1382))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s1384));
}
float s138b = s15a4;
(s138a = max(s138a, (s138b * 0.899999976)));
if ((s1225 == 20))
{
(s138a *= 0.75);
}
(s1228 = lerp(s1228, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s1388))), (s138a * 0.970000029)));
(scf6 = lerp(scf6, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s1389)) + ((0.00109999999 * s1387) * step(0.0, s1389))) + (s138b * 0.000899999985)) + (s1388 * 0.000250000012)) * s1384), s138a));
(scf5 = lerp(scf5, float3(0.5, 0.5, 1.0), s138a));
(scf1 = lerp(scf1, 0.860000014, s138a));
(scf3 = lerp(scf3, 1.0, s138a));
(scf4 *= (1.0 - s138a));
(scf2 *= (1.0 - s138a));
}
(s1228 *= lerp(1.0, scf3, 0.349999994));
(s1220.xyz = s1228);
if (((_uvFer.x + _uvFer.y) > 0.5))
{
int s138c = int_ctor((_uvChi.y + 0.5));
float s138d = {0.0};
{
float4 s138e = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(220, s138c), 0);
bool s15a5 = (s138e.w > 0.00100000005);
if (s15a5)
{
(s15a5 = (_uvFer.w < 0.5));
}
if (s15a5)
{
float3 s138f = (_uvRest - s138e.xyz);
float s1390 = (((length(s138f) / s138e.w) + ((f_rumore3((_uvRest * 34.0)) - 0.5) * 0.340000004)) + ((f_rumore3((_uvRest * 120.0)) - 0.5) * 0.159999996));
if ((s1390 < 1.0))
{
discard;
}
(s138d = (1.0 - smoothstep(0.0, 0.75, ((s1390 - 1.0) + ((f_rumore3((_uvRest * 60.0)) - 0.5) * 0.5)))));
}
}
{ for(int s1391 = {0}; (s1391 < 4); (s1391++))
{
(sc4d[int_ctor(clamp(float_ctor_int(s1391), 0.0, 3.0))] = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((198 + s1391), s138c), 0));
(sc4e[int_ctor(clamp(float_ctor_int(s1391), 0.0, 3.0))] = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int((202 + s1391), s138c), 0));
}
}
float3 s1392 = f_ferite(_uvRest);
if ((_uvFer.y > 0.5))
{
float s1393 = {0};
if (f_mozzo_float4(_uvRest, _uvFer, s1393))
{
discard;
}
(s1392.x = max(s1392.x, smoothstep(0.0500000007, 0.449999988, s1393)));
(s1392.y = max(s1392.y, s1393));
}
(s1392.x = max(s1392.x, smoothstep(0.0500000007, 0.449999988, s138d)));
(s1392.y = max(s1392.y, s138d));
(s1220.xyz = f_insanguina(s1220.xyz, s1392));
(scf1 = lerp(scf1, lerp(0.419999987, 0.170000002, s1392.y), (s1392.x * 0.899999976)));
(scf4 *= (1.0 - s1392.x));
}
(s1220.w = s107a);
float s1394 = clamp(scf1, 0.0500000007, 1.0);
float s1395 = scf2;
float s15a6 = {0};
if (gl_FrontFacing)
{
(s15a6 = 1.0);
}
else
{
(s15a6 = -1.0);
}
float s1396 = s15a6;
float3 s1397 = normalize(_uvNormal);
(s1397 *= s1396);
float3 s1398 = s1397;
{
float2 s1399 = ((scf5.xy * 2.0) - 1.0);
float3x3 s139a = f_getTangentFrame((-_uvViewPosition), s1397, _uvUvp);
(s1397 = normalize(mul(transpose(s139a), vec3_ctor((s1399 * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s1229))), sqrt(max(0.0500000007, (1.0 - dot(s1399, s1399))))))));
if ((s1225 == 20))
{
if ((!gl_FrontFacing))
{
(s1397 = (-s1397));
}
(s1397 = normalize((s1397 + (((s139a[0] * s1077.x) * 0.899999976) * s1077.z))));
float3 s139b = s139a[1];
float s139c = (s1077.y * 0.180000007);
(s1077 = normalize(((s139b + (s1397 * s139c)) + 9.99999975e-06)));
}
if ((scf6 != 0.0))
{
float3 s139d = ddx((-_uvViewPosition));
float3 s139e = ddy((-_uvViewPosition));
float3 s139f = cross(s139e, s1397);
float3 s13a0 = cross(s1397, s139d);
float s13a1 = dot(s139d, s139f);
float3 s13a2 = (sign(s13a1) * ((ddx(scf6) * s139f) + (ddy(scf6) * s13a0)));
(s1397 = normalize(((abs(s13a1) * s1397) + (clamp(s13a2, (-abs(s13a1)), abs(s13a1)) * 1.0))));
}
}
(s1222 += ((((s1220.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s1397, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
if ((_uuInsieme > 0.5))
{
f_insieme_(s1220.xyz, s1394, s1395, s1397);
if ((s10eb > 0.0))
{
(s1220.w *= (1.0 - s10eb));
}
else
{
if ((s10eb < 0.0))
{
(s1220.w = max(s1220.w, (((-s10eb) * 0.939999998) * (1.0 - smoothstep(20.0, 50.0, _uvFogDepth)))));
}
}
float s15a7 = {0};
if ((max(s1222.x, s1222.y) > 0.899999976))
{
(s15a7 = _uuGiorno.y);
}
else
{
(s15a7 = _uuGiorno.x);
}
(s1222 *= s15a7);
}
_sPhysicalMaterial_0 s13a3 = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s13a3._udiffuseColor = s1220.xyz);
(s13a3._udiffuseContribution = (s1220.xyz * (1.0 - s1395)));
(s13a3._umetalness = s1395);
float3 s13a4 = max(abs(ddx(s1398)), abs(ddy(s1398)));
float s13a5 = max(max(s13a4.x, s13a4.y), s13a4.z);
(s13a3._uroughness = max(s1394, 0.0450000018));
(s13a3._uroughness += s13a5);
(s13a3._uroughness = min(s13a3._uroughness, 1.0));
(s13a3._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s13a3._uspecularColorBlended = lerp(s13a3._uspecularColor, s1220.xyz, s1395));
(s13a3._uspecularF90 = 1.0);
float3 s13a6 = (-_uvViewPosition);
float3 s13a7 = s1397;
float3 s15a8 = {0, 0, 0};
if (_uisOrthographic)
{
(s15a8 = float3(0.0, 0.0, 1.0));
}
else
{
(s15a8 = normalize(_uvViewPosition));
}
float3 s13a8 = s15a8;
float3 s13a9 = {0.0, 0.0, 0.0};
float s13aa = clamp(dot(s13a7, s13a8), 0.0, 1.0);
(s13a3._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s13a3._uroughness, s13aa), 0.0).xy);
float s13ab = (s13a3._udfg.x + s13a3._udfg.y);
(s13a3._umultiScatteringCompensation = (1.0 + (s13a3._uspecularColorBlended * ((1.0 / s13ab) - 1.0))));
_sIncidentLight_0 s13ac = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s13ad = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s13ae = {0, 0, 0, 0, 0, 0};
(s13ad = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s13ad, s13ac);
(s13ae = _udirectionalLightShadows[0]);
if (_ureceiveShadow)
{
float2 s13af = abs((_uvDirectionalShadowCoord[0].xy - 0.5));
float s13b0 = max(s13af.x, s13af.y);
float s13b1 = _udirectionalLightShadows[1]._ushadowIntensity;
float s15a9 = {0};
if ((s13b1 > 0.0))
{
(s15a9 = smoothstep(0.270000011, 0.370000005, s13b0));
}
else
{
(s15a9 = smoothstep(0.430000007, 0.495000005, s13b0));
}
float s13b2 = s15a9;
float s13b3 = {1.0};
if ((s13b2 < 1.0))
{
(s13b3 = f_getShadow_float4(_udirectionalShadowMap[0], s13ae._ushadowMapSize, 1.0, s13ae._ushadowBias, s13ae._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
bool s15aa = (s13b2 > 0.0);
if (s15aa)
{
(s15aa = (s13b1 <= 0.0));
}
if (s15aa)
{
(s13b3 = lerp(s13b3, 1.0, s13b2));
}
else
{
if ((s13b2 > 0.0))
{
float2 s13b4 = abs((_uvDirectionalShadowCoord[1].xy - 0.5));
float s13b5 = (1.0 - smoothstep(0.419999987, 0.49000001, max(s13b4.x, s13b4.y)));
if ((s13b5 > 0.0))
{
(s13b3 = (lerp(s13b3, 1.0, s13b2) * lerp(1.0, f_getShadow_float4(_udirectionalShadowMap[1], _udirectionalLightShadows[1]._ushadowMapSize, 1.0, _udirectionalLightShadows[1]._ushadowBias, 1.0, _uvDirectionalShadowCoord[1]), (s13b2 * s13b5))));
}
}
}
(s13ac._ucolor *= s13b3);
}
if ((_uuInsieme > 0.5))
{
(s13ac._ucolor *= s10af);
}
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s13ac, s13a6, s13a7, s13a8, s13a9, s13a3, s1221);
(s13ad = _udirectionalLights[1]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s13ad, s13ac);
(s13ae = _udirectionalLightShadows[1]);
if ((_uuInsieme > 0.5))
{
(s13ac._ucolor *= s10af);
}
float3 s13b6 = f_getAmbientLightIrradiance(_uambientLightColor);
if ((_uuInsieme > 0.5))
{
float3 s13b7 = normalize(mul(s13a7, transpose(mat3_ctor(_uviewMatrix))));
(s13b6 = (f_luceCielo(s13b7, s10af) * s10ae));
bool s15ab = (_uuGiorno.w > 0.00999999978);
if ((!s15ab))
{
(s15ab = (_uuLumi[0].w > 0.0));
}
if (s15ab)
{
float3 s13b8 = (_ucameraPosition + _uvFoschiaDir);
(s13b6 += ((f_luceCase(s13b8, s13b7) * _uuGiorno.w) + f_luceLumi(s13b8, s13b7)));
}
}
(s13b6 += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s13a7));
float3 s13b9 = s13a7;
float3 s13ba = f_getIndirectLightRadiance(reflect((-s13a8), s13b9), s13b9, s13a3._uroughness);
float3 s13bb = {0.0, 0.0, 0.0};
if ((_uuInsieme < 0.5))
{
(s13b6 += f_getIBLIrradiance(s13a7));
}
float3 s13bc = {0, 0, 0};
bool s15ac = (_uuInsieme > 0.5);
if (s15ac)
{
(s15ac = (s13a3._uroughness > 0.620000005));
}
if (s15ac)
{
(s13bc = ((f_luceCielo(normalize(mul(lerp(reflect((-s13a8), s13a7), s13a7, (s13a3._uroughness * s13a3._uroughness)), transpose(mat3_ctor(_uviewMatrix)))), s10af) * 0.318309873) * _uenvMapIntensity));
}
else
{
(s13bc = f_getIBLRadiance(s13a8, s13a7, s13a3._uroughness));
}
if ((_uuInsieme > 0.5))
{
(s13bc *= (s10ae * (0.449999988 + (0.550000012 * s10af))));
}
(s13ba += s13bc);
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s13b6, s13a6, s13a7, s13a8, s13a9, s13a3, s1221);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s13ba, s13bb, s13a6, s13a7, s13a8, s13a9, s13a3, s1221);
f_luceStoffa__sReflectedLight_0(s1221, s1397, _uvViewPosition, scf0, s1394, scf4);
(s1221._uindirectDiffuse *= scf3);
(s1221._uindirectSpecular *= (scf3 * scf3));
bool s15af = (s1225 == 8);
if (s15af)
{
(s15af = (_uvUvp.x > 0.200000003));
}
bool s15ae = s15af;
if (s15ae)
{
(s15ae = (_uvUvp.y > 0.870000005));
}
bool s15ad = s15ae;
if (s15ad)
{
(s15ad = (s1229 < 5.0));
}
if (s15ad)
{
float3 s13bd = normalize(_uvViewPosition);
float s13be = dot(s1397, normalize((s13bd + float3(-0.360000014, 0.340000004, 0.819999993))));
float s13bf = dot(s1397, normalize((s13bd + float3(0.180000007, -0.349999994, 0.910000026))));
float s13c0 = ((1.0 - smoothstep(1.79999995, 5.0, s1229)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s13c1 = clamp((dot((s1221._uindirectDiffuse + s1221._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s1220.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s1221._uindirectSpecular += ((s13c0 * s13c1) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s13be)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s13bf)))));
}
bool s15b0 = (s1225 == 20);
if (s15b0)
{
(s15b0 = (s1079 > 0.0));
}
if (s15b0)
{
float3 s13c2 = normalize(_uvViewPosition);
float3 s13c3 = normalize((_udirectionalLights[0]._udirection + s13c2));
float s13c4 = clamp((dot(s1221._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s1220.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s13c5 = dot(s1077, s13c3);
float s13c6 = dot(normalize((s1077 - (s1397 * 0.159999996))), s13c3);
(s1221._udirectSpecular *= 0.349999994);
(s1221._udirectSpecular += (((_udirectionalLights[0]._ucolor * s1079) * s13c4) * ((0.0399999991 * pow(max(0.0, (1.0 - (s13c5 * s13c5))), 46.0)) + (((s1220.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s13c6 * s13c6))), 12.0)))));
float3 s13c7 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s13c8 = dot(s1077, normalize((s13c7 + s13c2)));
float s15ca = max(0.0, (1.0 - (s13c8 * s13c8)));
(s1221._uindirectSpecular += (((((s1079 * scf3) * s1221._uindirectDiffuse) / (s1220.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s15ca * s15ca) * s15ca) * s15ca) * s15ca) * s15ca) * s15ca) * s15ca) * s15ca)));
}
{
float3 s13c9 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s13ca = max(0.0, dot(_udirectionalLights[0]._udirection, s13c9));
float s13cb = (0.5 - (0.5 * dot(s1397, s13c9)));
bool s15b1 = (s1225 >= 7);
if (s15b1)
{
(s15b1 = (s1225 <= 9));
}
bool s13cc = s15b1;
float s15b2 = {0};
if (s13cc)
{
(s15b2 = 0.949999988);
}
else
{
(s15b2 = 0.25999999);
}
(s1221._uindirectDiffuse += (((((((s1220.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s13ca) * s13cb) * s15b2) * lerp(1.0, scf3, 0.600000024)));
if ((scf7 > 0.00999999978))
{
(s1221._udirectDiffuse *= (1.0 - (0.400000006 * scf7)));
(s1221._uindirectDiffuse = (lerp(s1221._uindirectDiffuse, (vec3_ctor(dot(s1221._uindirectDiffuse, float3(0.333000004, 0.333000004, 0.333000004))) * float3(1.08000004, 1.0, 0.879999995)), (0.699999988 * scf7)) + (((((s1220.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.170000002, 0.144999996, 0.115000002)) * scf7) * max(0.0, s13ca))));
}
if (s13cc)
{
float s13cd = dot(s1397, _udirectionalLights[0]._udirection);
float s15b3 = {0};
if ((s1225 == 7))
{
(s15b3 = 1.0);
}
else
{
float s15b4 = {0};
if ((s1225 == 8))
{
(s15b4 = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s15b4 = 0.0);
}
(s15b3 = s15b4);
}
(s1221._udirectDiffuse += ((((((s1220.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s15b3)) * smoothstep(-0.319999993, 0.0199999996, s13cd)) * smoothstep(0.550000012, 0.0799999982, s13cd)) * scf3));
}
}
{
float s15cb = (1.0 - clamp(dot(s1397, normalize(_uvViewPosition)), 0.0, 1.0));
float s13ce = ((s15cb * s15cb) * s15cb);
(s1221._uindirectDiffuse *= (1.0 + ((((1.0 - scf0) * scf4) * s13ce) * 1.60000002)));
bool s15b5 = (s1225 >= 7);
if (s15b5)
{
(s15b5 = (s1225 <= 9));
}
if (s15b5)
{
float s15b6 = {0};
if ((s1225 == 7))
{
(s15b6 = 0.800000012);
}
else
{
(s15b6 = 2.0);
}
(s1221._udirectDiffuse += (((s1220.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s13ce) * s15b6));
}
}
float3 s13cf = (s1221._udirectDiffuse + s1221._uindirectDiffuse);
float3 s13d0 = (s1221._udirectSpecular + s1221._uindirectSpecular);
float3 s13d1 = ((s13cf + s13d0) + s1222);
(out_pc_fragColor = vec4_ctor(s13d1, s1220.w));
if ((_uuInsieme > 0.5))
{
(out_pc_fragColor.xyz = f_aria_(out_pc_fragColor.xyz));
}
if ((_uuLineare < 0.5))
{
(out_pc_fragColor.xyz = f_toneMapping(out_pc_fragColor.xyz));
}
if ((_uuLineare < 0.5))
{
(out_pc_fragColor = f_linearToOutputTexel_float4(out_pc_fragColor));
}
float s13d2 = (1.0 - exp(((((-_ufogDensity) * _ufogDensity) * _uvFogDepth) * _uvFogDepth)));
if ((_uuInsieme < 0.5))
{
(out_pc_fragColor.xyz = lerp(out_pc_fragColor.xyz, _ufogColor, s13d2));
}
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
