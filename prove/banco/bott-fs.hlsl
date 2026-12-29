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
float4 vec4_ctor(float3 x0, float x1)
{
    return float4(x0, x1);
}
int int_ctor(float x0)
{
    return int(x0);
}
int2 ivec2_ctor_int_int(int x0, int x1)
{
    return int2(x0, x1);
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
uniform float4 _uuOrmeDove : register(c62);
uniform float3 _uuSoleV : register(c63);
uniform float2 _uuSoleA : register(c64);
uniform float _uuFine : register(c65);
uniform float4 _uuNubiDove : register(c66);
uniform float4 _uuNubiQ : register(c67);
uniform float _ufogDensity : register(c68);
uniform bool _ureceiveShadow : register(c69);
uniform float3 _uambientLightColor : register(c70);
uniform _sDirectionalLight_0 _udirectionalLights[2] : register(c71);
uniform _sHemisphereLight_0 _uhemisphereLights[1] : register(c75);
uniform _sDirectionalLightShadow_0 _udirectionalLightShadows[2] : register(c78);
uniform float _useraLume : register(c82);
static const uint _uossaT = 0;
static const uint _utinteT = 1;
static const uint _uscritte = 2;
static const uint _uuMonti = 3;
static const uint _uuSuolo = 4;
static const uint _uuPolvere = 5;
static const uint _uuOrme = 6;
static const uint _uuCieloT = 7;
static const uint _uuNubi = 8;
static const uint _udfgLUT = 9;
uniform Texture2D<float4> textures2D[10] : register(t0);
uniform SamplerState samplers2D[10] : register(s0);
static const uint _uenvMap = 10;
static const uint textureIndexOffsetCube = 10;
static const uint samplerIndexOffsetCube = 10;
uniform TextureCube<float4> texturesCube[1] : register(t10);
uniform SamplerState samplersCube[1] : register(s10);
static const uint _urilievo = 11;
static const uint _umasch = 12;
static const uint _upelli = 13;
static const uint textureIndexOffset2DArray = 11;
static const uint samplerIndexOffset2DArray = 11;
uniform Texture2DArray<float4> textures2DArray[3] : register(t11);
uniform SamplerState samplers2DArray[3] : register(s11);
static const uint _udirectionalShadowMap[2] = {14, 15};
static const uint textureIndexOffset2D_comparison = 14;
static const uint samplerIndexOffset2D_comparison = 14;
uniform Texture2D textures2D_comparison[2] : register(t14);
uniform SamplerComparisonState samplers2D_comparison[2] : register(s14);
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
    SamplerMetadata samplerMetadata[16] : packoffset(c4);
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
static float scbb = {0};
static float scbc = {0};
static float scbd = {0};
static float scbe = {0};
static float scbf = {0};
static float3 scc0 = {0, 0, 0};
static float scc1 = {0};
static float scc2 = {0.0};
static float3 s1013 = {0, 0, 0};
static float s1014 = {0.0};
static float s1015 = {0};
static float s1016 = {1.0};
static float s104a = {1.0};
static float s104b = {1.0};
static float s1087 = {0.0};
float3 f_NeutralToneMapping(in float3 sbd9)
{
(sbd9 *= _utoneMappingExposure);
float sbdc = min(sbd9.x, min(sbd9.y, sbd9.z));
float s1371 = {0};
if ((sbdc < 0.0799999982))
{
(s1371 = (sbdc - ((6.25 * sbdc) * sbdc)));
}
else
{
(s1371 = 0.0399999991);
}
float sbdd = s1371;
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
float f_cresta(in float sc4b)
{
float sc4c = (0.5 - (0.5 * cos((6.28318024 * (sc4b + (0.0549999997 * sin((6.28318024 * sc4b))))))));
return (((sc4c * sc4c) * (1.45000005 - (0.449999988 * sc4c))) - 0.360000014);
}
float f_storto(in float3 sc4e)
{
return ((0.5 * sin((((sc4e.x * 31.0) + (sc4e.y * 19.0)) + 1.0))) + (0.5 * sin((((sc4e.y * 43.0) - (sc4e.z * 37.0)) + (sc4e.x * 11.0)))));
}
float f_pSnodo(in float3 sc50, in float3 sc51, in float3 sc52, in float3 sc53, in float sc54, in float sc55, in float sc56)
{
float3 sc57 = (sc50 - sc51);
float sc58 = dot(sc57, sc52);
bool s1372 = (sc54 < 0.0599999987);
if ((!s1372))
{
(s1372 = (abs(sc58) > (sc55 * 3.20000005)));
}
if (s1372)
{
return 0.0;
}
float sc59 = dot(normalize(((sc57 - (sc52 * sc58)) + 9.99999975e-06)), sc53);
float sc5a = smoothstep(0.100000001, 1.5, sc54);
float sc5b = ((1.0 - sc59) * sc55);
float sc5c = (length(vec2_ctor(sc58, sc5b)) / sc55);
float sc5d = f_storto(sc50);
if ((sc55 > 0.0700000003))
{
float sc5e = (sc57.x / sc55);
float sc5f = (sc58 / (sc55 * sc56));
float sc60 = (1.0 - smoothstep(0.0, 0.720000029, abs((((sc5f + 0.670000017) + (0.289999992 * sc5e)) + (0.129999995 * sc5d)))));
float sc61 = (1.0 - smoothstep(0.0, 0.779999971, abs((((sc5f - 0.5) - (0.180000007 * sc5e)) + (0.119999997 * sc5d)))));
float sc62 = (1.0 - smoothstep(0.0, 0.920000017, abs(((sc5f + (0.189999998 * sc5e)) - (0.129999995 * sc5d)))));
float sc63 = ((((0.0460000001 * sc60) * (1.0 - smoothstep(-0.360000014, 0.74000001, sc5e))) + ((0.0659999996 * sc61) * smoothstep(-0.670000017, 0.430000007, sc5e))) + (0.0460000001 * sc62));
float sc64 = smoothstep(0.319999993, 0.899999976, ((-sc5e) * sign(sc51.x)));
float sc65 = (sc64 * smoothstep(-0.400000006, -0.200000003, (sc57.z / sc55)));
return (((sc5a * sc55) * smoothstep((0.0799999982 - (0.400000006 * sc65)), 0.850000024, sc59)) * sc63);
}
float sc66 = (atan_emu(sc58, (sc5b + (sc55 * 0.620000005))) / 3.14159012);
float sc67 = f_cresta((((((sc66 * 5.4000001) / sc56) + 0.300000012) + (0.340000004 * sc5d)) + (0.119999997 * sc5c)));
float sc68 = ((smoothstep(-0.949999988, 0.449999988, sc59) * exp((((-sc5c) * sc5c) * 0.300000012))) * (0.720000029 + (0.550000012 * sc5d)));
return (((sc5a * smoothstep(3.20000005, 2.29999995, (abs(sc58) / sc55))) * sc55) * (((0.300000012 * sc68) * sc67) + ((0.0350000001 * smoothstep(0.200000003, 1.0, sc59)) * exp((((-sc5c) * sc5c) * 1.39999998)))));
}
float f_pSpalla_float4(in float3 sc6a, in float4 sc6b, in float sc6c)
{
float sc6d = smoothstep(-0.449999988, 0.75, sc6b.w);
if ((sc6d < 0.0199999996))
{
return 0.0;
}
float s1373 = {0};
if ((sc6a.x < 0.0))
{
(s1373 = -1.0);
}
else
{
(s1373 = 1.0);
}
float sc6e = s1373;
float3 sc6f = (sc6a - sc6b.xyz);
(sc6f.x *= sc6e);
float sc70 = f_storto(sc6a);
float sc71 = exp(((-dot((sc6f - float3(-0.0450000018, 0.0599999987, 0.0)), (sc6f - float3(-0.0450000018, 0.0599999987, 0.0)))) / 0.00600000005));
float sc72 = ((0.0149999997 * sc71) * f_cresta((((sc6f.x + (0.219999999 * abs(sc6f.z))) + (0.0120000001 * sc70)) / (0.0460000001 * sc6c))));
float2 sc73 = vec2_ctor(((-sc6f.x) - 0.0149999997), ((-sc6f.y) - 0.0350000001));
float sc74 = length(sc73);
float sc75 = atan_emu(sc73.y, sc73.x);
float sc76 = (0.100000001 + (0.0700000003 * sc70));
(sc72 += (((((0.0120000001 * smoothstep(0.0350000001, 0.100000001, sc74)) * exp((((-sc74) * sc74) / ((sc76 * sc76) + 0.0120000001)))) * smoothstep(-0.899999976, -0.100000001, sc75)) * smoothstep(1.89999998, 1.20000005, sc75)) * f_cresta((((((sc75 * 1.54999995) / sc6c) + (sc74 * 2.20000005)) + (0.449999988 * sc70)) + 0.200000003))));
return (sc6d * sc72);
}
float f_pVita_float4(in float3 sc78, in float4 sc79, in float sc7a)
{
float sc7b = atan_emu(sc78.x, (sc78.z + 0.00999999978));
float sc7c = (sc78.y - sc79.w);
float sc7d = f_storto((sc78 * float3(0.600000024, 0.800000012, 0.600000024)));
float sc7e = exp((((-sc7c) * sc7c) / 0.0170000009));
if ((sc7e < 0.0299999993))
{
return 0.0;
}
float sc7f = (sc79.x * cos(sc7b));
float sc80 = ((-sc79.y) * sin(sc7b));
float sc81 = smoothstep(0.100000001, 0.850000024, (sc7f + sc80));
float sc82 = ((sc7c + (0.0219999999 * cos((sc7b * 2.0)))) + (0.0120000001 * sc7d));
return (sc7e * (((0.023 * sc81) * f_cresta(((sc82 / (0.0469999984 * sc7a)) + 0.400000006))) + ((0.00749999983 * smoothstep(0.119999997, 0.699999988, abs(sc79.z))) * f_cresta((((sc7c + ((sign(sc79.z) * sc7b) * 0.100000001)) / (0.0520000011 * sc7a)) + (0.300000012 * sc7d))))));
}
float f_pAnca_float4(in float3 sc84, in float4 sc85, in float sc86)
{
float sc87 = smoothstep(0.25, 1.5, sc85.w);
float2 sc88 = vec2_ctor((abs(sc84.x) - abs(sc85.x)), (sc84.y - sc85.y));
float sc89 = ((sc88.y + 0.0920000002) - (0.479999989 * sc88.x));
float sc8a = ((0.00899999961 * (1.0 - smoothstep(0.0, (0.0540000014 * sc86), abs(sc89)))) - (0.00300000003 * (1.0 - smoothstep(0.0, (0.0329999998 * sc86), abs((sc89 + 0.0540000014))))));
return (((sc87 * sc8a) * smoothstep(-0.0299999993, 0.0500000007, sc84.z)) * (1.0 - smoothstep(0.0399999991, 0.119999997, abs(sc88.x))));
}
float f_formaGamba(in float sc8c, in float sc8d, in float sc8e)
{
float sc8f = ((sc8c - 0.174999997) / 0.104999997);
float sc90 = ((sc8c + 0.125) / 0.061999999);
float sc91 = ((sc8c + 0.0520000011) / 0.0340000018);
float sc92 = ((sc8c - 0.0780000016) / 0.0320000015);
float sc93 = (sc8c / 0.0359999985);
return (((((((0.00800000038 * sc8d) * sc8d) * exp(((-sc8f) * sc8f))) + (((0.00999999978 * sc8e) * sc8e) * exp(((-sc90) * sc90)))) - ((0.00600000005 * (0.349999994 + (0.649999976 * sc8e))) * exp(((-sc91) * sc91)))) - ((0.00449999981 * sc8d) * exp(((-sc92) * sc92)))) + ((((0.00749999983 * sc8d) * sc8d) * sc8d) * exp(((-sc93) * sc93))));
}
float f_pGamba_float4(in float3 sc9b, in float4 sc9c, in float sc9d)
{
bool s1374 = (sc9b.y > 0.819999993);
if ((!s1374))
{
(s1374 = (sc9b.y < 0.129999995));
}
if (s1374)
{
return 0.0;
}
float s1375 = {0};
if ((sc9b.x < 0.0))
{
(s1375 = -1.0);
}
else
{
(s1375 = 1.0);
}
float sc9e = s1375;
float sc9f = (sc9b.y - sc9c.y);
float sca0 = smoothstep(0.150000006, 1.35000002, sc9c.w);
float sca1 = f_storto((sc9b * float3(1.0, 0.699999988, 1.0)));
float sca2 = {0.0};
float2 sca3 = vec2_ctor((abs(sc9b.x) - 0.108999997), (sc9b.z - 0.00400000019));
float sca4 = length(sca3);
float2 sca5 = (sca3 / max(sca4, 0.00999999978));
float sca6 = max(sca5.y, 0.0);
float sca7 = max((-sca5.y), 0.0);
if ((sca4 < 0.0199999996))
{
return 0.0;
}
(sca2 += f_formaGamba(sc9f, sca6, sca7));
float sca8 = (smoothstep(0.150000006, 0.189999998, sc9b.y) * smoothstep(0.435000002, 0.284999996, sc9b.y));
if ((sca8 > 0.00999999978))
{
float sca9 = (((sc9b.y + ((0.0130000003 * sin(((sca5.x * 1.70000005) + (sc9e * 1.29999995)))) * sca5.y)) + (0.0109999999 * sca1)) / (0.0540000014 * sc9d));
float scaa = (0.579999983 + (0.419999987 * sin((((sca5.x * 2.29999995) + ((sca5.y * 1.60000002) * sc9e)) + (sc9b.y * 41.0)))));
(sca2 += ((((0.0149999997 * sca8) * scaa) * (0.800000012 + ((0.449999988 * sca0) * sca6))) * f_cresta(sca9)));
}
bool s1376 = (sca0 > 0.00999999978);
if (s1376)
{
(s1376 = (abs(sc9f) < 0.150000006));
}
if (s1376)
{
float scab = (smoothstep(0.100000001, 0.850000024, sca7) * smoothstep(0.144999996, 0.0549999997, abs(sc9f)));
(sca2 += (((sca0 * 0.0109999999) * scab) * f_cresta(((((sc9f + ((0.0199999996 * sca5.x) * sc9e)) + (0.00800000038 * sca1)) / (0.0500000007 * sc9d)) + 0.5))));
float scac = ((abs(sca5.x) * smoothstep(0.0199999996, 0.400000006, sca5.y)) * smoothstep(0.899999976, 0.550000012, sca5.y));
(sca2 += ((((sca0 * 0.00350000011) * scac) * smoothstep(0.129999995, 0.0399999991, abs(sc9f))) * f_cresta(((((abs(sc9f) - (0.0340000018 * sca5.y)) + (0.00600000005 * sca1)) / (0.0439999998 * sc9d)) + 0.300000012))));
}
return sca2;
}
float f_passoTuta(in bool scc4, in bool scc5)
{
float s1377 = {0};
if ((scc4 && scc5))
{
(s1377 = 3.58585858);
}
else
{
(s1377 = 3.5999999);
}
return s1377;
}
float3 f_puntoTuta(in float scc7, in float scc8, in float scc9, in float scca, in float sccb)
{
float sccc = abs((frac((scc8 / scc9)) - 0.5));
float sccd = (1.0 - smoothstep(0.159999996, 0.469999999, (sccb / scc9)));
float scce = lerp(0.74000001, (1.0 - smoothstep(0.310000002, 0.430000007, sccc)), sccd);
float sccf = (0.300000012 + (0.5 * scca));
float scd0 = ((1.0 - smoothstep(max(0.0, (0.600000024 - sccf)), sccf, scc7)) * min(1.0, (0.600000024 / sccf)));
float scd1 = ((scd0 * scce) * (1.0 - smoothstep(1.60000002, 3.79999995, scca)));
float scd2 = (scd1 * (1.0 - ((0.550000012 * smoothstep(0.0399999991, 0.389999986, sccc)) * sccd)));
float scd3 = ((scd0 * smoothstep(0.360000014, 0.479999989, sccc)) * (1.0 - smoothstep(0.180000007, 0.649999976, max(scca, sccb))));
return vec3_ctor(scd1, scd2, scd3);
}
float f_intreccioTuta(in float scd5, in float scd6)
{
return (sin((scd5 * 6.28318548)) * (1.0 - smoothstep(0.140000001, 0.460000008, scd6)));
}
float3 f_tessutoCucito(in float2 scd8, in float3 scd9, in float3 scda, in float3 scdb, inout float scdc, inout float scdd)
{
float scde = (scd8.x * 8.0);
float scdf = floor(scde);
float sce0 = clamp(((frac(scde) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float sce1 = (scd8.y * 2000.0);
bool sce2 = (scdf == 4.0);
bool sce3 = (scdf == 5.0);
bool sce4 = (scdf == 6.0);
bool sce5 = (sce1 > 180.0);
bool s1378 = sce4;
if ((!s1378))
{
bool s1379 = sce2;
if (s1379)
{
(s1379 = (!sce5));
}
(s1378 = s1379);
}
bool sce6 = s1378;
float s137a = {0};
if (sce5)
{
(s137a = 200.0);
}
else
{
(s137a = 0.0);
}
(sce1 -= s137a);
float s137b = {0};
if (sce4)
{
(s137b = 120.0);
}
else
{
float s137c = {0};
if (sce3)
{
(s137c = 154.0);
}
else
{
float s137d = {0};
if (sce2)
{
float s137e = {0};
if (sce5)
{
(s137e = 87.0);
}
else
{
(s137e = 40.0);
}
(s137d = s137e);
}
else
{
float s137f = {0};
if (sce5)
{
(s137f = 44.0);
}
else
{
(s137f = 130.0);
}
(s137d = s137f);
}
(s137c = s137d);
}
(s137b = s137c);
}
float sce7 = s137b;
float s1380 = {0};
if (sce4)
{
(s1380 = 540.0);
}
else
{
float s1381 = {0};
if (sce3)
{
(s1381 = 180.0);
}
else
{
float s1382 = {0};
if (sce2)
{
float s1383 = {0};
if (sce5)
{
(s1383 = 28.0);
}
else
{
(s1383 = 355.0);
}
(s1382 = s1383);
}
else
{
float s1384 = {0};
if ((scdf == 3.0))
{
(s1384 = 19.0);
}
else
{
(s1384 = 116.0);
}
(s1382 = s1384);
}
(s1381 = s1382);
}
(s1380 = s1381);
}
float sce8 = s1380;
float sce9 = (sce0 * sce8);
float s1385 = {0};
if (sce6)
{
(s1385 = 999.0);
}
else
{
(s1385 = min(sce9, (sce8 - sce9)));
}
float scea = s1385;
float sceb = min(sce1, (sce7 - sce1));
float scec = min(scea, sceb);
float2 sced = max(float2(0.0799999982, 0.0799999982), (fwidth(vec2_ctor(sce9, sce1)) * exp2(_uuScarto)));
bool scee = (scea < sceb);
float3 s1386 = {0, 0, 0};
if (sce2)
{
(s1386 = scda);
}
else
{
(s1386 = scd9);
}
float3 scef = s1386;
if (sce4)
{
(scef = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), scd9, 0.119999997));
}
if (sce3)
{
(scef = ((scd9 * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s1387 = {0};
if ((scdf == 3.0))
{
(s1387 = 2.5999999);
}
else
{
(s1387 = 4.0);
}
float scf0 = abs((scec - s1387));
if (sce3)
{
(scf0 = min(scf0, abs((scec - 8.0))));
float scf1 = min(abs((sce1 - 46.0)), abs((sce1 - 108.0)));
bool s1388 = (scf1 < scf0);
if (s1388)
{
(s1388 = (scea > 8.0));
}
if (s1388)
{
(scf0 = scf1);
(scee = false);
}
}
float s1389 = {0};
if (scee)
{
(s1389 = sced.x);
}
else
{
(s1389 = sced.y);
}
float scf2 = s1389;
float s138a = {0};
if (scee)
{
(s138a = sced.y);
}
else
{
(s138a = sced.x);
}
float scf3 = s138a;
float s138b = {0};
if (scee)
{
(s138b = sce1);
}
else
{
(s138b = sce9);
}
float scf4 = s138b;
float3 scf5 = f_puntoTuta(scf0, scf4, f_passoTuta(sce2, sce6), scf2, scf3);
float scf6 = ((1.0 - smoothstep(0.449999988, (1.35000002 + (scf2 * 0.5)), scf0)) * (1.0 - smoothstep(1.45000005, 4.0, scf2)));
float scf7 = (1.0 - smoothstep(0.0, 2.79999995, scec));
(scef *= (((1.0 - (0.209999993 * scf6)) - (0.170000002 * scf7)) - (0.230000004 * scf5.z)));
float scf8 = (1.0 - smoothstep(0.200000003, 1.60000002, abs((scec - 1.60000002))));
float s138c = {0};
if (sce2)
{
(s138c = 0.75999999);
}
else
{
(s138c = 0.239999995);
}
(scef = lerp(scef, lerp(scef, scdb, 0.189999998), (scf8 * s138c)));
float3 scf9 = min(float3(0.779999971, 0.779999971, 0.779999971), ((scef * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(scef = lerp(scef, scf9, scf5.x));
(scdc += ((((0.000260000001 * scf8) - (0.000180000003 * scf6)) + (0.00033000001 * scf5.y)) - (0.000119999997 * scf5.z)));
float s138d = {0};
if (sce2)
{
(s138d = 0.270000011);
}
else
{
(s138d = 0.449999988);
}
float s138e = {0};
if (sce2)
{
(s138e = 0.0);
}
else
{
float s138f = {0};
if (sce4)
{
(s138f = 0.25);
}
else
{
(s138f = 0.140000001);
}
(s138e = s138f);
}
float scfa = ((sce1 * s138d) + (sce9 * s138e));
float scfb = f_intreccioTuta(scfa, (fwidth(scfa) * exp2(_uuScarto)));
float scfc = (f_intreccioTuta(sce9, sced.x) * (1.0 - scf5.x));
float s1390 = {0};
if ((sce4 || sce2))
{
(s1390 = 0.129999995);
}
else
{
(s1390 = 0.0549999997);
}
(scef *= ((1.0 + (scfb * s1390)) + (0.0480000004 * scfc)));
float s1391 = {0};
if (sce2)
{
(s1391 = 0.00026999999);
}
else
{
(s1391 = 9.00000014e-05);
}
(scdc += ((scfb * s1391) + (3.50000009e-05 * scfc)));
float s1392 = {0};
if (sce2)
{
(s1392 = 0.910000026);
}
else
{
float s1393 = {0};
if (sce4)
{
(s1393 = 0.670000017);
}
else
{
float s1394 = {0};
if (sce3)
{
(s1394 = 0.850000024);
}
else
{
(s1394 = 0.810000002);
}
(s1393 = s1394);
}
(s1392 = s1393);
}
(scdd = (((s1392 - (0.0850000009 * scf5.y)) + (0.0350000001 * scfb)) + (0.0179999992 * scfc)));
return scef;
}
float3 f_davantiPista_int(in float scfe, in int scff, in float3 sd00, in float3 sd01, in float3 sd02)
{
if ((scff < 0))
{
return lerp(sd00, sd01, step(1.31799996, scfe));
}
if ((scff > 6))
{
(scff -= 7);
}
if ((scff == 1))
{
float3 s1395 = {0, 0, 0};
if ((scfe > 1.38300002))
{
(s1395 = sd01);
}
else
{
float3 s1396 = {0, 0, 0};
if ((scfe > 1.35300004))
{
(s1396 = sd02);
}
else
{
(s1396 = sd00);
}
(s1395 = s1396);
}
return s1395;
}
if ((scff == 2))
{
float3 s1397 = {0, 0, 0};
if ((scfe > 1.30400002))
{
(s1397 = sd02);
}
else
{
float3 s1398 = {0, 0, 0};
if ((scfe > 1.17799997))
{
(s1398 = sd01);
}
else
{
(s1398 = sd00);
}
(s1397 = s1398);
}
return s1397;
}
if ((scff == 3))
{
float3 s1399 = {0, 0, 0};
if ((scfe > 1.38300002))
{
(s1399 = sd01);
}
else
{
(s1399 = sd00);
}
return s1399;
}
if ((scff == 4))
{
float3 s139a = {0, 0, 0};
if ((scfe > 1.30400002))
{
(s139a = sd00);
}
else
{
(s139a = sd01);
}
return s139a;
}
if ((scff == 5))
{
float3 s139b = {0, 0, 0};
if ((scfe > 1.30400002))
{
(s139b = sd00);
}
else
{
float3 s139c = {0, 0, 0};
if ((scfe > 1.17799997))
{
(s139c = sd02);
}
else
{
(s139c = sd01);
}
(s139b = s139c);
}
return s139b;
}
if ((scff == 6))
{
float3 s139d = {0, 0, 0};
bool s139e = (scfe > 1.35300004);
if (s139e)
{
(s139e = (scfe < 1.38300002));
}
if (s139e)
{
(s139d = sd02);
}
else
{
(s139d = sd00);
}
return s139d;
}
return sd00;
}
float3 f_rifinituraTuta(in float sd04, in float sd05, in float3 sd06, in float3 sd07, in float3 sd08, in float3 sd09, in float sd0a, inout float sd0b, inout float sd0c, inout float sd0d, inout float sd0e)
{
float sd0f = floor((sd05 / 100.0));
float sd10 = (sd05 - (floor((sd05 / 200.0)) * 200.0));
float3 sd11 = {0, 0, 0};
(sd0d = 0.0);
(sd0e = 1.0);
(sd0c = 0.819999993);
bool s139f = (sd0f > 11.5);
if (s139f)
{
(s139f = (sd0f < 13.5));
}
if (s139f)
{
float sd12 = (sd10 / 10.0);
(sd11 = lerp(float3(0.300000012, 0.310000002, 0.330000013), float3(0.159999996, 0.165000007, 0.180000007), smoothstep(0.449999988, 0.800000012, sd12)));
(sd0d = 0.850000024);
(sd0e = 0.0);
(sd0c = lerp(0.300000012, 0.460000008, smoothstep(0.5, 0.899999976, sd12)));
return sd11;
}
bool s13a0 = (sd0f > 13.5);
if (s13a0)
{
(s13a0 = (sd0f < 15.5));
}
if (s13a0)
{
(sd11 = float3(0.0219999999, 0.0240000002, 0.0280000009));
(sd0c = 0.439999998);
(sd0e = 0.0);
return sd11;
}
bool s13a1 = (sd0f > 9.5);
if (s13a1)
{
(s13a1 = (sd0f < 11.5));
}
if (s13a1)
{
float sd13 = frac(((sd10 / 1.70000005) + (sd04 * 2.0)));
float sd14 = (smoothstep(0.0500000007, 0.5, sd13) * smoothstep(1.0, 0.550000012, sd13));
(sd11 = (lerp(float3(0.0179999992, 0.0199999996, 0.0250000004), (lerp(sd08, float3(0.5, 0.5, 0.5), 0.300000012) * 0.800000012), step(0.720000029, frac(((sd10 / 5.0999999) - sd04)))) * (0.600000024 + (0.600000024 * sd14))));
(sd0c = 0.779999971);
return sd11;
}
bool s13a2 = (sd0f > 15.5);
if (s13a2)
{
(s13a2 = (sd0f < 17.5));
}
if (s13a2)
{
(sd11 = float3(0.800000012, 0.819999993, 0.839999974));
(sd11 = lerp(sd11, float3(0.0299999993, 0.170000002, 0.419999987), step(48.0, sd10)));
(sd11 = lerp(sd11, float3(0.800000012, 0.200000003, 0.0500000007), (step(44.0, sd10) * step(sd10, 48.0))));
float sd15 = ((((step(12.0, sd10) * step(sd10, 26.0)) * step(0.119999997, sd04)) * step(sd04, 0.879999995)) * step(0.449999988, frac(((sd04 * 23.0) + (0.600000024 * sin((sd04 * 61.0)))))));
(sd11 = lerp(sd11, float3(0.0299999993, 0.0299999993, 0.0299999993), sd15));
(sd11 = lerp(sd11, float3(0.25, 0.25, 0.25), ((((step(0.119999997, sd04) * step(sd04, (0.300000012 + (0.25 * step(0.5, frac((sd10 * 0.0829999968))))))) * step(31.0, sd10)) * step(sd10, 41.0)) * step(0.550000012, frac((sd10 / 5.0))))));
(sd0c = 0.219999999);
(sd0e = 0.0);
return sd11;
}
bool s13a3 = (sd0f > 7.5);
if (s13a3)
{
(s13a3 = (sd0f < 8.5));
}
if (s13a3)
{
float sd16 = (abs((sd04 - 0.5)) * 2.0);
(sd11 = lerp(lerp(sd08, float3(0.600000024, 0.620000005, 0.639999986), 0.720000029), (sd06 * 0.550000012), smoothstep(0.620000005, 0.800000012, sd16)));
(sd0c = 0.400000006);
(sd0e = 0.300000012);
(sd0b += (0.000119999997 * (1.0 - (sd16 * sd16))));
return sd11;
}
if ((sd0f > 18.5))
{
float sd17 = (min(sd04, (1.0 - sd04)) * 20.0);
float sd18 = max(0.0799999982, (fwidth(sd10) * exp2(_uuScarto)));
(sd11 = lerp(float3(0.0299999993, 0.0329999998, 0.0399999991), sd06, 0.100000001));
float sd19 = f_intreccioTuta((sd10 / 1.60000002), (sd18 / 1.60000002));
(sd11 *= (1.0 + (0.280000001 * sd19)));
float3 sd1a = f_puntoTuta(abs((sd17 - 2.4000001)), sd10, 3.4000001, max(0.0799999982, ((fwidth(sd04) * exp2(_uuScarto)) * 20.0)), sd18);
(sd11 = lerp(sd11, float3(0.159999996, 0.170000002, 0.189999998), (sd1a.x * 0.800000012)));
(sd0b += ((7.9999998e-05 * sd19) + (0.000300000014 * sd1a.y)));
(sd0c = 0.879999995);
return sd11;
}
bool sd1b = (sd0f < 3.5);
bool s13a4 = (sd0f > 3.5);
if (s13a4)
{
(s13a4 = (sd0f < 5.5));
}
bool sd1c = s13a4;
bool s13a5 = (sd0f > 5.5);
if (s13a5)
{
(s13a5 = (sd0f < 7.5));
}
bool sd1d = s13a5;
bool s13a6 = (sd0f > 8.5);
if (s13a6)
{
(s13a6 = (sd0f < 9.5));
}
bool sd1e = s13a6;
bool sd1f = (sd0f > 17.5);
if ((sd1e || sd1f))
{
(sd10 = mod_emu(sd05, 100.0));
}
float s13a7 = {0};
if (sd1b)
{
(s13a7 = 138.0);
}
else
{
float s13a8 = {0};
if (sd1c)
{
(s13a8 = 147.0);
}
else
{
float s13a9 = {0};
if (sd1d)
{
(s13a9 = 46.0);
}
else
{
float s13aa = {0};
if (sd1e)
{
(s13aa = 68.0);
}
else
{
(s13aa = 560.0);
}
(s13a9 = s13aa);
}
(s13a8 = s13a9);
}
(s13a7 = s13a8);
}
float sd20 = s13a7;
float s13ab = {0};
if (sd1b)
{
(s13ab = 150.0);
}
else
{
float s13ac = {0};
if (sd1c)
{
(s13ac = 45.0);
}
else
{
float s13ad = {0};
if (sd1d)
{
(s13ad = 655.0);
}
else
{
float s13ae = {0};
if (sd1e)
{
(s13ae = 70.0);
}
else
{
(s13ae = 38.0);
}
(s13ad = s13ae);
}
(s13ac = s13ad);
}
(s13ab = s13ac);
}
float sd21 = s13ab;
if (sd1d)
{
(sd10 *= 3.44700003);
}
float2 sd22 = vec2_ctor((sd04 * sd20), sd10);
float2 sd23 = max(float2(0.0799999982, 0.0799999982), (fwidth(sd22) * exp2(_uuScarto)));
float s13af = {0};
if (sd1f)
{
(s13af = 999.0);
}
else
{
(s13af = min(sd22.x, (sd20 - sd22.x)));
}
float sd24 = s13af;
float sd25 = min(sd10, (sd21 - sd10));
float sd26 = min(sd24, sd25);
bool sd27 = (sd24 < sd25);
float3 s13b0 = {0, 0, 0};
if (sd1f)
{
float3 s13b1 = {0, 0, 0};
if ((sd0a > 0.5))
{
(s13b1 = sd06);
}
else
{
(s13b1 = sd09);
}
float s13b2 = {0};
if ((sd0a > 0.5))
{
(s13b2 = 0.300000012);
}
else
{
(s13b2 = 0.519999981);
}
(s13b0 = lerp(s13b1, float3(0.0199999996, 0.0219999999, 0.0270000007), s13b2));
}
else
{
float3 s13b3 = {0, 0, 0};
if (sd1e)
{
(s13b3 = (lerp(sd09, sd07, 0.5) * 0.819999993));
}
else
{
float3 s13b4 = {0, 0, 0};
if ((sd0a > 0.5))
{
(s13b4 = sd06);
}
else
{
float s13b5 = {0};
if (sd1b)
{
(s13b5 = 0.920000017);
}
else
{
(s13b5 = 1.0);
}
(s13b4 = (sd09 * s13b5));
}
(s13b3 = s13b4);
}
(s13b0 = s13b3);
}
(sd11 = s13b0);
if (sd1f)
{
float sd28 = f_intreccioTuta((sd22.x / 3.0999999), (sd23.x / 3.0999999));
(sd11 *= (1.0 + ((0.159999996 * sd28) * (1.0 - (sd0a * 0.600000024)))));
(sd0b += ((0.000300000014 * sd28) * (1.0 - (sd0a * 0.600000024))));
}
else
{
if (sd1e)
{
float2 sd29 = vec2_ctor(min((sd22.x - 10.0), ((sd20 - 10.0) - sd22.x)), min((sd10 - 9.0), (52.0 - sd10)));
float sd2a = smoothstep(-0.400000006, 0.600000024, min(sd29.x, sd29.y));
float3 sd2b = lerp(float3(0.600000024, 0.639999986, 0.680000007), float3(0.0299999993, 0.170000002, 0.419999987), step(38.0, sd10));
(sd2b = lerp(sd2b, float3(0.0500000007, 0.0500000007, 0.0500000007), ((step(0.5, frac((sd22.x / 4.30000019))) * step(sd10, 22.0)) * step(14.0, sd10))));
(sd11 = lerp(sd11, sd2b, sd2a));
(sd0c = lerp(sd0c, 0.159999996, sd2a));
(sd0e = (1.0 - sd2a));
(sd0b -= (0.000500000024 * sd2a));
if ((sd2a > 0.5))
{
return sd11;
}
}
}
float sd2c = abs((sd26 - 2.5999999));
float sd2d = abs((sd26 - 7.5999999));
float sd2e = min(sd2c, sd2d);
float s13b6 = {0};
if (sd27)
{
(s13b6 = sd10);
}
else
{
(s13b6 = sd22.x);
}
float s13b7 = {0};
if (sd27)
{
(s13b7 = sd23.x);
}
else
{
(s13b7 = sd23.y);
}
float s13b8 = {0};
if (sd27)
{
(s13b8 = sd23.y);
}
else
{
(s13b8 = sd23.x);
}
float3 sd2f = f_puntoTuta(sd2e, s13b6, 3.5, s13b7, s13b8);
float s13b9 = {0};
if (sd27)
{
(s13b9 = sd23.x);
}
else
{
(s13b9 = sd23.y);
}
float sd30 = s13b9;
float sd31 = (1.0 - smoothstep(1.39999998, 4.0, sd30));
float sd32 = ((1.0 - smoothstep(0.449999988, (1.39999998 + (sd30 * 0.5)), sd2e)) * sd31);
float sd33 = (1.0 - smoothstep(0.0, 2.5999999, sd26));
(sd11 *= (((1.0 - (0.219999999 * sd32)) - (0.200000003 * sd33)) - (0.219999999 * sd2f.z)));
(sd11 = lerp(sd11, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd11 * 1.5) + float3(0.0450000018, 0.0500000007, 0.057))), sd2f.x));
float sd34 = ((sd22.x + sd22.y) * 0.419999987);
float sd35 = f_intreccioTuta(sd34, (fwidth(sd34) * exp2(_uuScarto)));
(sd11 *= (1.0 + (0.0599999987 * sd35)));
(sd0b += (((((4.99999987e-05 * sd35) - (0.000199999995 * sd32)) + (0.000300000014 * sd2f.y)) - (9.99999975e-05 * sd2f.z)) + ((0.000199999995 * smoothstep(0.200000003, 1.60000002, sd26)) * (1.0 - smoothstep(2.0, 5.0, sd26)))));
(sd0c = ((0.810000002 + (0.0299999993 * sd35)) - (0.0799999982 * sd2f.y)));
return sd11;
}
float3 f_telaVera(in float3 sd37)
{
(sd37 = max(sd37, float3(0.0, 0.0, 0.0)));
float sd38 = dot(sd37, float3(0.212599993, 0.715200007, 0.0722000003));
float sd39 = max(sd37.x, max(sd37.y, sd37.z));
(sd37 = lerp(vec3_ctor(sd38), sd37, (0.930000007 - (0.0700000003 * smoothstep(0.25, 0.899999976, sd39)))));
float s13ba = {0};
if ((sd39 < 0.360000014))
{
(s13ba = sd39);
}
else
{
(s13ba = (0.360000014 + (0.400000006 * (1.0 - exp(((-(sd39 - 0.360000014)) / 0.400000006))))));
}
float sd3a = s13ba;
return (((sd37 * (sd3a / max(sd39, 9.99999975e-05))) * 0.970000029) + float3(0.0209999997, 0.0215000007, 0.023));
}
void f_luceStoffa__sReflectedLight_0(inout _sReflectedLight_0 sd3c, in float3 sd3d, in float3 sd3e, in float sd3f, in float sd40, in float sd41)
{
float sd42 = (1.0 - clamp(dot(sd3d, normalize(sd3e)), 0.0, 1.0));
float sd43 = ((sd42 * sd42) * (1.0 - (0.449999988 * sd42)));
float sd44 = (1.0 - smoothstep(0.620000005, 0.910000026, sd40));
float sd45 = lerp(1.0, (0.170000002 + (0.200000003 * sd44)), sd3f);
(sd3c._udirectSpecular *= sd45);
(sd3c._uindirectSpecular *= sd45);
(sd3c._uindirectDiffuse *= (1.0 + ((sd3f * (0.0900000036 + (0.649999976 * sd41))) * sd43)));
}
float f_caso(in float2 sed8);
;
float f_onde(in float2 sedb);
;
float4 f_cella_int(in int seb6);
;
float2 f_filaCalzone(in float sd4d, in float sd4e, in float sd4f)
{
float sd50 = (1.0 - smoothstep(0.800000012, 2.20000005, sd4f));
float sd51 = abs(sd4d);
return vec2_ctor(((smoothstep((0.550000012 + (sd4f * 0.5)), 0.200000003, sd51) * step(0.340000004, frac((sd4e * 290.0)))) * sd50), (smoothstep((1.5 + sd4f), 0.200000003, sd51) * (1.0 - smoothstep(2.0, 7.0, sd4f))));
}
void f_cuciCalzone(inout float3 sd53, in float sd54, in float sd55, in float sd56, in float sd57)
{
float2 sd58 = f_filaCalzone((sd54 - 2.20000005), sd55, sd56);
float2 sd59 = f_filaCalzone((sd54 - 6.5999999), (sd55 + 0.00170000002), sd56);
float sd5a = (smoothstep((1.10000002 + sd56), 0.100000001, abs(sd54)) * (1.0 - smoothstep(2.5, 9.0, sd56)));
(sd53 *= ((1.0 - (0.400000006 * sd5a)) - (0.129999995 * max(sd58.y, sd59.y))));
(sd53 = lerp(sd53, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd53 * 1.5) + 0.0350000001)), (max(sd58.x, sd59.x) * 0.800000012)));
(scc1 += (((((0.000419999997 * smoothstep(-0.600000024, 0.600000024, sd54)) * smoothstep(9.0, 7.0, sd54)) - (0.000260000001 * max(sd58.y, sd59.y))) + (0.000199999995 * max(sd58.x, sd59.x))) * sd57));
}
float3 f_taglioCalzone_int(in float3 sd5c, in float3 sd5d, in int sd5e, in float sd5f, inout float sd60)
{
float3 sd61 = _uvRest;
float sd62 = sd61.y;
float2 sd63 = vec2_ctor(((abs(sd61.x) - 0.0879999995) - (0.0289999992 * clamp(((0.894999981 - sd62) / 0.800000012), 0.0, 1.0))), (sd61.z + 0.00400000019));
float sd64 = max(length(sd63), 0.00999999978);
float sd65 = atan_emu(sd63.x, sd63.y);
float sd66 = abs(sd65);
float sd67 = ((sd65 - 1.62) * sd64);
float3 sd68 = lerp((sd5c * 0.419999987), float3(0.0140000004, 0.0170000009, 0.0240000002), 0.349999994);
float sd69 = dot(sd5c, float3(0.300000012, 0.550000012, 0.150000006));
float3 s13bb = {0, 0, 0};
if ((sd69 < 0.0299999993))
{
(s13bb = ((sd5c * 1.89999998) + 0.0120000001));
}
else
{
(s13bb = (sd5c * 0.699999988));
}
float3 sd6a = s13bb;
(sd60 = 1000.0);
if ((sd5e == 1))
{
float sd6b = (0.0299999993 + (0.0199999996 * smoothstep(0.300000012, 0.800000012, sd62)));
float sd6c = (abs(sd67) - sd6b);
(sd5c = lerp(sd5c, sd5d, smoothstep(sd5f, (-sd5f), sd6c)));
(sd60 = sd6c);
}
else
{
if ((sd5e == 2))
{
float sd6d = max((abs(((sd62 - 0.485000014) - (0.0199999996 * cos((sd65 * 2.0))))) - 0.135000005), ((sd66 - 1.01999998) * sd64));
(sd5c = lerp(sd5c, sd68, (smoothstep(sd5f, (-sd5f), sd6d) * 0.850000024)));
(sd60 = sd6d);
}
else
{
if ((sd5e == 3))
{
float sd6e = (abs(((sd65 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd62))) * sd64)) - 0.00419999985);
(sd5c = lerp(sd5c, sd5d, (smoothstep(sd5f, (-sd5f), sd6e) * step(sd62, 0.800000012))));
float sd6f = ((sd65 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd62))) * sd64);
(sd5c = lerp(sd5c, sd68, ((smoothstep((-sd5f), sd5f, (sd6f - 0.00419999985)) * smoothstep(sd5f, (-sd5f), sd67)) * 0.800000012)));
}
else
{
if ((sd5e == 4))
{
float sd70 = (((sd62 - 0.439999998) - (0.0299999993 * sin(sd65))) - (0.0140000004 * cos(sd65)));
(sd5c = lerp(sd5c, sd68, (smoothstep(sd5f, (-sd5f), sd70) * 0.899999976)));
(sd5c = lerp(sd5c, sd5d, smoothstep(sd5f, (-sd5f), (abs((sd70 - 0.00899999961)) - 0.00449999981))));
(sd60 = sd70);
}
else
{
if ((sd5e == 5))
{
float sd71 = (abs((abs((sd67 - 0.00600000005)) - 0.0130000003)) - 0.00620000018);
(sd5c = lerp(sd5c, sd5d, (smoothstep(sd5f, (-sd5f), sd71) * smoothstep(0.189999998, 0.200000003, sd62))));
(sd60 = sd71);
}
else
{
if ((sd5e == 6))
{
float2 sd72 = (vec2_ctor(((sd65 * sd64) + (sd61.x * 0.300000012)), sd62) * 13.0);
(sd72 += (0.5 * vec2_ctor(f_onde((sd72 * 0.5)), f_onde(((sd72 * 0.5) + 7.0)))));
float2 sd73 = floor(sd72);
float2 sd74 = frac(sd72);
float s13bc = {0};
if ((f_caso(sd73) > 0.5))
{
(s13bc = 1.0);
}
else
{
(s13bc = -1.0);
}
float s13bd = {0};
if ((f_caso(sd73) > 0.5))
{
(s13bd = 0.0);
}
else
{
(s13bd = 1.0);
}
float sd75 = step(((sd74.x * s13bc) + s13bd), sd74.y);
float sd76 = f_caso((sd73 + (sd75 * 17.0)));
(sd5c = lerp(sd5c, sd6a, ((step(0.449999988, sd76) * 0.75) + (step(0.819999993, sd76) * 0.25))));
}
}
}
}
}
}
return sd5c;
}
void f_calzoniNeve_int(inout float3 sd78, in float3 sd79, in float3 sd7a, in int sd7b, in float sd7c, in float sd7d, in float sd7e)
{
float3 sd7f = _uvRest;
float sd80 = abs(sd7f.x);
float sd81 = sd7f.y;
float sd82 = clamp(((0.894999981 - sd81) / 0.800000012), 0.0, 1.0);
float2 sd83 = vec2_ctor(((sd80 - 0.0879999995) - (0.0289999992 * sd82)), (sd7f.z + 0.00400000019));
float sd84 = max(length(sd83), 0.00999999978);
float sd85 = atan_emu(sd83.x, sd83.y);
float sd86 = abs(sd85);
float sd87 = max(0.00039999999, (sd7c * 0.000600000028));
float sd88 = smoothstep(0.800000012, 0.74000001, sd81);
float sd89 = ((sd85 - 1.62) * sd84);
float sd8a = ((sd85 + 1.62) * sd84);
float sd8b = smoothstep(1.35000002, 0.899999976, sd86);
float sd8c = smoothstep(1.75, 2.29999995, sd86);
float sd8d = {0};
(sd78 = f_taglioCalzone_int(sd78, sd7a, sd7b, sd87, sd8d));
if ((sd7d < 0.00999999978))
{
return;
}
if ((sd7b != 5))
{
f_cuciCalzone(sd78, (sd89 * 1000.0), sd81, sd7c, sd7d);
}
f_cuciCalzone(sd78, ((-sd8a) * 1000.0), sd81, sd7c, (sd7d * sd88));
bool s13be = (abs(sd8d) < 0.0120000001);
if (s13be)
{
(s13be = (sd7b != 5));
}
if (s13be)
{
float s13bf = {0};
if ((sd7b == 1))
{
(s13bf = sd81);
}
else
{
(s13bf = (sd85 * sd84));
}
f_cuciCalzone(sd78, (sd8d * 1000.0), s13bf, sd7c, sd7d);
}
if ((sd86 > 1.5))
{
f_cuciCalzone(sd78, (((0.846000016 - (0.0299999993 * smoothstep(0.100000001, 0.0, sd80))) - sd81) * 1000.0), sd7f.x, sd7c, sd7d);
}
float sd8e = ((((abs((sd81 - 0.714999974)) * 0.550000012) + (max(0.0, (abs((sd7f.z + 0.00999999978)) - 0.0)) * 1.0)) - 0.0579999983) * 1000.0);
bool s13c0 = (sd80 < 0.061999999);
if (s13c0)
{
(s13c0 = (abs(sd8e) < 12.0));
}
if (s13c0)
{
f_cuciCalzone(sd78, sd8e, (sd7f.z + sd81), sd7c, sd7d);
}
{ for(int sd8f = {0}; (sd8f < 2); (sd8f++))
{
float s13c1 = {0};
if ((sd8f == 0))
{
(s13c1 = 1.0);
}
else
{
(s13c1 = -1.0);
}
float sd90 = s13c1;
float sd91 = ((1.62 - sd86) / 0.720000029);
bool s13c2 = (sd91 < 0.0);
if ((!s13c2))
{
(s13c2 = (sd91 > 1.0));
}
if (s13c2)
{
continue;
}
float sd92 = ((((sd81 - 0.49000001) - (sd90 * (0.0520000011 - (0.0260000005 * sd91)))) * 1000.0) * sd90);
float sd93 = (1.0 - smoothstep(0.75, 1.0, sd91));
float2 sd94 = f_filaCalzone((sd92 - 2.4000001), (sd86 * sd84), sd7c);
float sd95 = ((smoothstep((1.20000005 + sd7c), 0.100000001, abs(sd92)) * sd93) * (1.0 - smoothstep(2.5, 9.0, sd7c)));
(sd78 *= (1.0 - (0.360000014 * sd95)));
(sd78 = lerp(sd78, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd78 * 1.5) + 0.0350000001)), ((sd94.x * sd93) * 0.75)));
(scc1 += (((-0.00039999999 * sd95) + (((0.00109999999 * exp((((-sd92) * sd92) * 0.00600000005))) * sd93) * step(0.0, (-sd92)))) * sd7d));
}
}
int s13c3 = {0};
if ((sd7f.x < 0.0))
{
(s13c3 = 195);
}
else
{
(s13c3 = 194);
}
float sd96 = smoothstep(0.25, 1.10000002, f_cella_int(s13c3).w);
int s13c4 = {0};
if ((sd7f.x < 0.0))
{
(s13c4 = 213);
}
else
{
(s13c4 = 212);
}
float sd97 = smoothstep(0.349999994, 1.45000005, f_cella_int(s13c4).w);
bool s13c5 = (sd7f.z < 0.0);
if (s13c5)
{
(s13c5 = (sd81 > 0.680000007));
}
if (s13c5)
{
if ((sd80 < 0.0120000001))
{
f_cuciCalzone(sd78, (sd7f.x * 1000.0), sd81, sd7c, sd7d);
}
float sd98 = ((sd97 * exp((((-sd80) * sd80) / 0.000449999992))) * smoothstep(0.689999998, 0.74000001, sd81));
(sd78 *= (1.0 - (0.419999987 * sd98)));
(scbe *= (1.0 - (0.349999994 * sd98)));
}
{
float sd99 = ((sd97 * exp((((-((sd81 - 0.639999986) + (0.100000001 * (sd80 - 0.100000001)))) * ((sd81 - 0.639999986) + (0.100000001 * (sd80 - 0.100000001)))) / 0.000150000007))) * smoothstep(2.0, 2.5999999, sd86));
(sd78 *= (1.0 - (0.200000003 * sd99)));
}
float sd9a = f_onde(vec2_ctor(((sd85 * 2.0999999) + (sd7f.x * 9.0)), (sd81 * 9.0)));
float sd9b = (((sd81 + (0.0199999996 * sin(((sd85 * 1.70000005) + (sd9a * 4.0))))) + (0.0160000008 * sd9a)) * 1.0);
float sd9c = (((pow((0.5 + (0.5 * sin(((sd9b * 104.0) + (sd9a * 2.5999999))))), 1.70000005) * smoothstep(0.215000004, 0.254999995, sd81)) * smoothstep(0.38499999, 0.289999992, sd81)) * smoothstep(0.25, 0.600000024, (f_onde(vec2_ctor(((sd85 * 1.29999995) + 3.0), (sd81 * 26.0))) + (0.25 * sd8c))));
float sd9d = (((pow((0.5 + (0.5 * sin((((sd81 + (((0.100000001 * abs((sd85 - (3.1400001 * sign(sd85))))) * sd84) * sign((sd81 - 0.485000014)))) * 118.0) + (sd9a * 1.60000002))))), 1.79999995) * smoothstep(0.0850000009, 0.00999999978, abs((sd81 - 0.485000014)))) * sd8c) * sd96);
float sd9e = ((((pow((0.5 + (0.5 * sin((((sd81 - (sd80 * 1.10000002)) * 92.0) + (sd9a * 2.20000005))))), 1.89999998) * smoothstep(0.644999981, 0.699999988, sd81)) * smoothstep(0.800000012, 0.75, sd81)) * sd8b) * smoothstep(0.170000002, 0.100000001, sd80));
float s1535 = (0.5 + (0.5 * sin(((atan_emu((sd80 - 0.0120000001), (sd81 - 0.689999998)) * 9.0) + (sd9a * 1.60000002)))));
float sd9f = ((((s1535 * s1535) * smoothstep(1.89999998, 2.5, sd86)) * smoothstep(0.159999996, 0.0500000007, length(vec2_ctor(sd80, (sd81 - 0.699999988))))) * sd97);
float sda0 = ((((sd9f * 0.699999988) + (sd9c * 0.800000012)) + sd9d) + (sd9e * 0.800000012));
float sda1 = (1.0 - smoothstep(4.0, 14.0, sd7c));
(scc1 += ((sda0 * 0.00209999993) * sd7d));
float s13c6 = {0};
if (((((sd9c + sd9d) + sd9e) + sd9f) > 0.0199999996))
{
(s13c6 = 1.0);
}
else
{
(s13c6 = 0.0);
}
(sd78 *= (1.0 + (((0.109999999 * sda0) - ((0.0549999997 * s13c6) * smoothstep(0.300000012, 0.0, sda0))) * sda1)));
float sda2 = (max((exp(((-dot(vec2_ctor((sd85 * sd84), (sd81 - 0.5)), vec2_ctor((sd85 * sd84), (sd81 - 0.5)))) / 0.00319999992)) * step(sd86, 1.39999998)), ((exp((((-(sd81 - 0.74000001)) * (sd81 - 0.74000001)) / 0.00359999994)) * sd8c) * 0.800000012)) * (0.400000006 + (0.600000024 * sd7e)));
(sd78 = lerp(sd78, ((sd78 * 1.17999995) + 0.00800000038), (sda2 * 0.550000012)));
(scbc = clamp((scbc - (0.0900000036 * sda2)), 0.550000012, 0.949999988));
}
void f_stampaNeve_int(inout float3 sda4, in float3 sda5, in float3 sda6, in float3 sda7, in int sda8, in bool sda9, in float sdaa, in float sdab, in float sdac, in float sdad, in float sdae, in float sdaf, in float sdb0, in float sdb1, in float sdb2)
{
float3 sdb3 = _uvRest;
float sdb4 = dot(sda4, float3(0.300000012, 0.550000012, 0.150000006));
float3 s13c7 = {0, 0, 0};
if ((sdb4 < 0.0399999991))
{
(s13c7 = ((sda4 * 1.89999998) + 0.0140000004));
}
else
{
(s13c7 = (sda4 * 0.660000026));
}
float3 sdb5 = s13c7;
float sdb6 = atan_emu(sdb3.x, (sdb3.z + 0.00999999978));
if ((sda8 == 0))
{
float2 s13c8 = {0, 0};
if (sda9)
{
(s13c8 = vec2_ctor((sdb3.z * 1.5), ((sdb3.y - abs(sdb3.x)) * 0.800000012)));
}
else
{
(s13c8 = vec2_ctor((sdb6 * 0.170000002), sdb3.y));
}
float2 sdb7 = (s13c8 * 11.0);
(sdb7 += (0.600000024 * vec2_ctor(f_onde((sdb7 * 0.600000024)), f_onde(((sdb7 * 0.600000024) + 5.0)))));
float2 sdb8 = floor(sdb7);
float2 sdb9 = frac(sdb7);
bool sdba = (f_caso(sdb8) > 0.5);
float s13c9 = {0};
if (sdba)
{
(s13c9 = step(sdb9.x, sdb9.y));
}
else
{
(s13c9 = (2.0 + step((1.0 - sdb9.x), sdb9.y)));
}
float sdbb = f_caso((sdb8 + (s13c9 * 17.0)));
(sda4 = lerp(sda4, sdb5, (step(0.449999988, sdbb) * 0.800000012)));
(sda4 = lerp(sda4, sda6, (step(0.860000014, sdbb) * 0.899999976)));
}
if ((sda8 == 1))
{
{ for(int sdbc = {0}; (sdbc < 3); (sdbc++))
{
float sdbd = ((sdaa + 0.075000003) + (0.0340000018 * float_ctor_int(sdbc)));
float3 s13ca = {0, 0, 0};
if ((sdbc == 1))
{
(s13ca = sda7);
}
else
{
(s13ca = sda6);
}
(sda4 = lerp(sda4, s13ca, smoothstep(sdb0, (-sdb0), (abs(sdbd) - 0.0125000002))));
}
}
}
bool s13cb = (sda8 == 2);
if (s13cb)
{
(s13cb = (!sda9));
}
if (s13cb)
{
float sdbe = ((abs((frac((sdb6 * 3.20000005)) - 0.5)) * 0.100000001) - 0.0250000004);
float sdbf = ((sdab - 0.075000003) + sdbe);
(sda4 = lerp(sda4, sda5, ((smoothstep(sdb0, (-sdb0), (abs(sdbf) - 0.0170000009)) * step(0.0, sdab)) * step(sdac, 0.0))));
(sda4 = lerp(sda4, sda7, ((smoothstep(sdb0, (-sdb0), (abs((sdbf + 0.0399999991)) - 0.00700000022)) * step(0.0, sdab)) * step(sdac, 0.0))));
}
bool s13cc = (sda8 == 3);
if (s13cc)
{
(s13cc = (!sda9));
}
if (s13cc)
{
float sdc0 = ((f_onde(vec2_ctor(((sdb3.z * 13.0) + (sdb3.x * 9.0)), (sdb3.y * 11.0))) * 0.699999988) + (f_onde(vec2_ctor((sdb3.z * 31.0), (sdb3.y * 27.0))) * 0.300000012));
float sdc1 = frac((sdc0 * 9.0));
float sdc2 = max((fwidth((sdc0 * 9.0)) * exp2(_uuScarto)), 0.0199999996);
(sda4 = lerp(sda4, lerp(sda4, sda7, 0.550000012), ((smoothstep((0.100000001 + sdc2), 0.100000001, min(sdc1, (1.0 - sdc1))) * smoothstep(0.0, sdb0, sdaf)) * (1.0 - smoothstep(0.300000012, 0.899999976, sdc2)))));
}
if ((sda8 == 5))
{
float s13cd = {0};
if (sda9)
{
(s13cd = (sdb3.y - abs(sdb3.x)));
}
else
{
(s13cd = (sdb3.y + (0.550000012 * abs(sdb3.x))));
}
float sdc3 = frac((s13cd * 15.0));
float sdc4 = (((fwidth(sdb3.y) * exp2(_uuScarto)) * 15.0) + 0.00999999978);
float sdc5 = (smoothstep((0.5 + sdc4), (0.5 - sdc4), sdc3) * smoothstep(0.0, sdc4, sdc3));
if (sda9)
{
(sda4 = lerp(sda4, sdb5, (sdc5 * 0.550000012)));
}
else
{
(sda4 = lerp(sda4, sda6, ((sdc5 * step(0.0, sdab)) * step(sdac, 0.0))));
}
}
bool s13cf = (sda8 == 6);
if (s13cf)
{
(s13cf = (!sda9));
}
bool s13ce = s13cf;
if (s13ce)
{
(s13ce = (sdaa < -0.0500000007));
}
if (s13ce)
{
float2 sdc6 = (vec2_ctor(((sdb6 * 0.155000001) + sdb3.y), ((sdb6 * 0.155000001) - sdb3.y)) * 17.0);
float2 sdc7 = abs((frac(sdc6) - 0.5));
float sdc8 = (0.5 - max(sdc7.x, sdc7.y));
float sdc9 = max((sdb2 * 0.0170000009), 0.0120000001);
float sdca = smoothstep((0.0500000007 + sdc9), 0.00999999978, sdc8);
(sda4 *= (1.0 - ((0.300000012 * sdca) * (1.0 - smoothstep(0.0500000007, 0.200000003, sdc9)))));
(scc1 += ((0.00159999996 * smoothstep(0.0, 0.300000012, sdc8)) * sdb1));
}
}
void f_giaccaNeve_int(inout float3 sdcc, in float3 sdcd, in float3 sdce, in float3 sdcf, in int sdd0, in bool sdd1, in bool sdd2, in float sdd3, in float sdd4, in float sdd5, in float sdd6, in float sdd7)
{
bool sdd8 = (_uvUvp.y > 0.644999981);
float s13d0 = {0};
if (sdd8)
{
(s13d0 = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s13d0 = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float sdd9 = s13d0;
float sdda = (1.0 - (4.0 * abs((frac((_uvUvp.x + 0.25)) - 0.5))));
float sddb = (1.0 - abs(sdda));
float sddc = (sddb * sddb);
float sddd = abs(_uvRest.x);
float sdde = dot(vec3_ctor((sddd - 0.209999993), (_uvRest.y - 1.42799997), _uvRest.z), float3(0.691999972, -0.699999988, 0.148000002));
bool sddf = (sdd0 > 6);
if (sddf)
{
(sdd0 -= 7);
}
bool s13d1 = (sdd0 == 2);
if ((!s13d1))
{
(s13d1 = (sdd0 == 5));
}
bool sde0 = s13d1;
float s13d2 = {0};
if (sde0)
{
(s13d2 = ((sddd - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s13d2 = ((_uvRest.y - 1.38300002) + (0.419999987 * sddd)));
}
float sde1 = s13d2;
if ((!sde0))
{
(sde1 += ((0.159999996 * smoothstep(-0.112000003, -0.0659999996, ((0.699999988 * (sddd - 0.209999993)) + (0.691999972 * (_uvRest.y - 1.42799997))))) * smoothstep(0.0350000001, 0.0850000009, sdde)));
}
float sde2 = (min(sde1, (0.136999995 - sdde)) * 1.45000005);
float s13d3 = {0};
if (sdd8)
{
(s13d3 = (0.870000005 - sdd9));
}
else
{
(s13d3 = (sdd9 - 0.0850000009));
}
float sde3 = s13d3;
float sde4 = max(0.000199999995, ((fwidth(sde2) * exp2(_uuScarto)) * 0.550000012));
float sde5 = smoothstep((-sde4), sde4, sde2);
float sde6 = (1.0 - smoothstep((-sde4), sde4, sde3));
float sde7 = min(abs(sde2), abs(sde3));
float3 sde8 = sdcd;
float sde9 = (smoothstep((-sde4), sde4, (sde2 + 0.0430000015)) - sde5);
if ((sdd0 >= 0))
{
float s13d4 = {0};
if (sdd8)
{
(s13d4 = sde2);
}
else
{
(s13d4 = ((sdd9 - 0.495000005) + (0.101999998 * sddc)));
}
float sdea = s13d4;
float s13d5 = {0};
if (sdd8)
{
(s13d5 = ((0.600000024 - sdd9) + (0.0659999996 * sdda)));
}
else
{
(s13d5 = ((sdd9 - 0.660000026) + (0.129999995 * sddc)));
}
float sdeb = s13d5;
float sdec = smoothstep((-sde4), sde4, sdea);
float sded = smoothstep((-sde4), sde4, sdeb);
float sdee = (((sddb - 0.600000024) + (0.140000001 * abs((sdd9 - 0.379999995)))) - (0.0920000002 * smoothstep(0.150000006, 0.550000012, sdd9)));
(sdee -= (0.899999976 * smoothstep(0.660000026, 0.800000012, sdd9)));
float sdef = smoothstep((-sde4), sde4, sdee);
if ((sdd0 == 1))
{
(sde8 = lerp(lerp(sdcd, sdcf, sde9), sdce, sde5));
}
if ((sdd0 == 2))
{
float3 s13d6 = {0, 0, 0};
if (sdd8)
{
(s13d6 = sdcd);
}
else
{
(s13d6 = lerp(lerp(sdcd, sdce, sdec), lerp(sdcd, sdcf, ((1.0 - sdef) * ((1.0 - sde5) - sde9))), sded));
}
(sde8 = s13d6);
}
if ((sdd0 == 3))
{
float s13d7 = {0};
if (sdd8)
{
(s13d7 = sde5);
}
else
{
(s13d7 = max(sde5, sdef));
}
(sde8 = lerp(sdcd, sdce, s13d7));
}
if ((sdd0 == 4))
{
(sde8 = lerp(sdce, sdcd, sded));
}
if ((sdd0 == 5))
{
float3 s13d8 = {0, 0, 0};
if (sdd8)
{
(s13d8 = sdcd);
}
else
{
(s13d8 = lerp(lerp(sdce, sdcf, sdec), sdcd, sded));
}
(sde8 = s13d8);
}
if ((sdd0 == 6))
{
(sde8 = lerp(sdcd, sdcf, sde9));
}
if (sddf)
{
f_stampaNeve_int(sde8, sdcd, sdce, sdcf, sdd0, sdd8, sde2, sdea, sdeb, sddb, sdd9, sdee, sde4, sdd4, sdd3);
}
bool s13d9 = (!sdd8);
if (s13d9)
{
bool s13db = (sdd0 == 2);
if ((!s13db))
{
(s13db = (sdd0 == 4));
}
bool s13da = s13db;
if ((!s13da))
{
(s13da = (sdd0 == 5));
}
(s13d9 = s13da);
}
if (s13d9)
{
float s13dc = {0};
if ((sdd0 == 4))
{
(s13dc = abs(sdeb));
}
else
{
(s13dc = min(abs(sdea), abs(sdeb)));
}
(sde7 = min(sde7, s13dc));
}
bool s13dd = (sdd0 == 1);
if ((!s13dd))
{
(s13dd = (sdd0 == 6));
}
if (s13dd)
{
(sde7 = min(sde7, abs((sde2 + 0.0430000015))));
}
float3 s13de = {0, 0, 0};
bool s13df = sdd8;
if (s13df)
{
bool s13e0 = (sdd0 == 1);
if ((!s13e0))
{
(s13e0 = (sdd0 == 3));
}
(s13df = s13e0);
}
if (s13df)
{
(s13de = sdce);
}
else
{
(s13de = sdcd);
}
float3 sdf0 = s13de;
float3 s13e1 = {0, 0, 0};
bool s13e2 = (sdd0 == 4);
if (s13e2)
{
(s13e2 = (!sdd8));
}
if (s13e2)
{
(s13e1 = sdce);
}
else
{
float s13e3 = {0};
if (sdd8)
{
(s13e3 = 0.5);
}
else
{
(s13e3 = 0.550000012);
}
(s13e1 = (sdf0 * s13e3));
}
(sde8 = lerp(sde8, s13e1, sde6));
float s13e4 = {0};
if (sdd8)
{
(s13e4 = ((sdd9 - 0.564999998) + (0.108000003 * sdda)));
}
else
{
(s13e4 = (sdee - 0.0939999968));
}
float sdf1 = s13e4;
bool s13e5 = sddf;
if (s13e5)
{
(s13e5 = (sdd0 == 1));
}
if (s13e5)
{
(sdf1 = min(sdf1, ((-sde2) - 0.200000003)));
}
float sdf2 = (smoothstep((-sde4), sde4, sdf1) * (1.0 - sde6));
float sdf3 = (1.0 - smoothstep((0.0130000003 - sde4), (0.0130000003 + sde4), abs((sdf1 + 0.0250000004))));
float3 sdf4 = lerp((sde8 * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s13e6 = {0, 0, 0};
if ((sdd0 == 0))
{
(s13e6 = sdcd);
}
else
{
float3 s13e7 = {0, 0, 0};
if ((sdd0 == 3))
{
(s13e7 = sdce);
}
else
{
(s13e7 = sdcf);
}
(s13e6 = s13e7);
}
float3 sdf5 = s13e6;
if (sdd8)
{
(sde8 = lerp(sde8, sdf4, (sdf2 * 0.899999976)));
(sde8 = lerp(sde8, sdf5, (sdf3 * 0.910000026)));
}
else
{
(sde8 = lerp(sde8, sdf4, (sdf2 * 0.74000001)));
(sde8 = lerp(sde8, sdf5, (((sdf3 * 0.620000005) * (1.0 - sde5)) * (1.0 - sde6))));
}
if (sde0)
{
float sdf6 = smoothstep((-sde4), sde4, (sde2 + 0.0340000018));
float3 s13e8 = {0, 0, 0};
if ((sdd0 == 5))
{
(s13e8 = sdcf);
}
else
{
(s13e8 = sdcd);
}
(sde8 = lerp(sde8, lerp(s13e8, sdce, sde5), sdf6));
(sde7 = min(sde7, abs((sde2 + 0.0340000018))));
}
(sde7 = min(sde7, abs(sdf1)));
(sdcc = lerp(sde8, sdcc, sdd7));
}
float s13e9 = {0};
if (sdd8)
{
(s13e9 = 570.0);
}
else
{
(s13e9 = 745.0);
}
float sdf7 = (sde7 * s13e9);
float s13ea = {0};
if (sdd8)
{
(s13ea = 840.0);
}
else
{
(s13ea = 1280.0);
}
float sdf8 = (_uvUvp.x * s13ea);
float sdf9 = (1.0 - smoothstep(0.850000024, 2.0999999, sdd3));
float sdfa = (1.0 - smoothstep(0.349999994, (2.79999995 + (sdd3 * 0.379999995)), sdf7));
float sdfb = min(abs((sdf7 - 3.0)), abs((sdf7 - 7.5)));
float sdfc = (1.0 - smoothstep(0.280000001, 1.29999995, sdfb));
float sdfd = ((sdfc * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((sdf8 / 3.5999999)) - 0.5))))) * sdf9);
float sdfe = ((1.0 - smoothstep(2.0, 11.0, sdd3)) * (1.0 - sdd7));
float s13eb = {0};
if (sdd8)
{
(s13eb = 0.0);
}
else
{
(s13eb = (smoothstep(0.720000029, 0.954999983, sddb) * (1.0 - smoothstep(0.639999986, 0.74000001, sdd9))));
}
float sdff = max(sde6, s13eb);
float se00 = ((sde6 * abs((frac((sdf8 / 3.79999995)) - 0.5))) * sdf9);
float se01 = ((((0.000339999999 * sdfd) - (0.000560000015 * sdfa)) - ((0.000220000002 * sdfc) * sdf9)) + (0.000390000001 * se00));
(scc1 += ((se01 * sdfe) * sdd4));
(scbe *= (1.0 - ((0.25999999 * sdfa) * sdfe)));
(sdcc *= ((1.0 - (0.0700000003 * sdff)) - (sdfe * (((0.25 * sdfa) + ((0.119999997 * sdfc) * sdf9)) + (0.25 * se00)))));
(sdcc = lerp(sdcc, min(float3(0.839999974, 0.839999974, 0.839999974), ((sdcc * 1.49000001) + 0.0460000001)), ((sdfd * 0.769999981) * sdfe)));
float s13ec = {0};
if (sdd1)
{
(s13ec = 0.785000026);
}
else
{
float s13ed = {0};
if (sdd2)
{
(s13ed = 0.833999991);
}
else
{
(s13ed = 0.875999987);
}
(s13ec = s13ed);
}
float se02 = s13ec;
float se03 = lerp(0.5, sdd5, (1.0 - smoothstep(0.649999976, 3.0, sdd3)));
float se04 = ((sdd6 - 0.5) * (1.0 - smoothstep(3.0, 11.0, sdd3)));
(scbc = clamp((((se02 + (0.0799999982 * sdff)) + (0.0759999976 * (se03 - 0.5))) - (0.0820000023 * se04)), 0.649999976, 0.949999988));
float s13ee = {0};
if (sdd1)
{
(s13ee = 0.159999996);
}
else
{
float s13ef = {0};
if (sdd2)
{
(s13ef = 0.219999999);
}
else
{
(s13ef = 0.319999993);
}
(s13ee = s13ef);
}
(scbf = s13ee);
float s13f0 = {0};
if (sdd1)
{
(s13f0 = 0.790000021);
}
else
{
(s13f0 = 1.0);
}
(scbb = s13f0);
float s13f1 = {0};
if (sdd1)
{
(s13f1 = 0.135000005);
}
else
{
(s13f1 = 0.0820000023);
}
(sdcc *= (1.0 + (s13f1 * se04)));
}
void f_bottoncino(inout float3 se06, in float2 se07, in float se08, in float3 se09, in float se0a)
{
float se0b = (length(se07) / se08);
if ((se0b > 1.60000002))
{
return;
}
float se0c = max((fwidth(se0b) * exp2(_uuScarto)), 0.0199999996);
float se0d = smoothstep((1.0 + se0c), (1.0 - se0c), se0b);
float2 se0e = ((abs(se07) / se08) - 0.239999995);
(se06 = lerp((se06 * (1.0 - (0.300000012 * smoothstep(1.60000002, 1.0, se0b)))), ((se09 * (0.800000012 + (0.349999994 * smoothstep(0.620000005, 0.800000012, se0b)))) * (1.0 - (0.75 * smoothstep((0.159999996 + se0c), (0.159999996 - se0c), length(se0e))))), se0d));
(scbc = lerp(scbc, 0.340000004, se0d));
(scbb *= (1.0 - se0d));
(scc1 += ((0.00109999999 * smoothstep(1.04999995, 0.850000024, se0b)) * se0a));
}
void f_collettoGente(inout float3 se10, in bool se11, in float se12, in float se13)
{
if (se11)
{
float se14 = abs(_uvRest.x);
float se15 = sin(((_uvRest.x * 9000.0) + (_uvRest.y * 5200.0)));
(se10 = ((float3(0.360000014, 0.0199999996, 0.0340000018) * (0.860000014 + (0.200000003 * f_onde((_uvRest.xy * 190.0))))) * (1.0 - ((0.349999994 * smoothstep(0.0160000008, 0.00800000038, se14)) * step(0.00779999979, se14)))));
(scc1 += ((3.9999999e-05 * se15) * se13));
(scbc = 0.460000008);
return;
}
float se16 = ((_uvUvp.y - 0.981999993) * 3333.30005);
if ((se16 < 14.0))
{
f_cuciCalzone(se10, se16, (_uvRest.x + _uvRest.z), se12, se13);
}
(se10 *= 1.03999996);
(scc1 += (((4.99999987e-05 * sin((((_uvRest.x + _uvRest.y) + _uvRest.z) * 7000.0))) * se13) * (1.0 - smoothstep(0.200000003, 0.600000024, se12))));
}
void f_camiciaGente_int(inout float3 se18, in float3 se19, in int se1a, in float se1b, in float se1c, in bool se1d)
{
float3 se1e = _uvRest;
float se1f = abs(se1e.x);
float se20 = se1e.y;
float se21 = max(0.00039999999, (se1b * 0.000600000028));
float se22 = ((((se1f - 0.209999993) * 0.694999993) - ((se20 - 1.42799997) * 0.703000009)) + (se1e.z * 0.149000004));
bool se23 = (_uvUvp.y > 0.644999981);
bool s13f2 = (se1e.z > 0.0);
if (s13f2)
{
(s13f2 = (!se23));
}
bool se24 = s13f2;
if ((se1a == 3))
{
if (se24)
{
float se25 = max(max(((se1f - 0.125) + ((0.100000001 * smoothstep(1.01999998, 1.13499999, se20)) * 0.550000012)), (se20 - 1.13499999)), (0.985000014 - se20));
if ((abs(se25) < 0.0140000004))
{
f_cuciCalzone(se18, ((-se25) * 1000.0), (se20 + se1e.x), se1b, se1c);
}
if ((se25 < 0.0))
{
(scc1 += (0.00120000006 * se1c));
}
float2 se26 = vec2_ctor((se1e.x / 0.0135000004), (se20 - 1.245));
float se27 = floor(se26.x);
float se28 = (0.0120000001 + ((0.0850000009 * pow(f_caso(vec2_ctor(se27, 3.70000005)), 1.39999998)) * exp((((-se27) * se27) * 0.0120000001))));
float se29 = step(0.239999995, frac(((se20 - 1.245) * 110.0)));
float se2a = ((((step(abs((se27 + 0.5)), 8.0) * step(0.180000007, frac(se26.x))) * step(0.0, se26.y)) * step(se26.y, se28)) * lerp(se29, 0.75999999, smoothstep(2.0, 5.0, se1b)));
(se18 = lerp(se18, lerp(se19, float3(0.850000024, 0.850000024, 0.850000024), (0.550000012 * smoothstep(0.0, 0.0900000036, se26.y))), (se2a * 0.920000017)));
(scbc = lerp(scbc, 0.479999989, se2a));
float se2b = abs(((se1f - 0.0280000009) - ((0.00999999978 * sin(((se20 * 60.0) + (se1e.x * 40.0)))) * 0.400000006)));
float se2c = ((smoothstep((0.0027999999 + se21), (0.0027999999 - se21), se2b) * step((1.33500004 + (0.0199999996 * step(0.0, se1e.x))), se20)) * step(se20, 1.47000003));
(se18 = lerp(se18, (float3(0.620000005, 0.620000005, 0.620000005) * (0.600000024 + (0.400000006 * step(0.5, frac((se20 * 260.0)))))), se2c));
(scc1 += ((0.00139999995 * se2c) * se1c));
}
return;
}
float3 se2d = se18;
bool se2e = (se1a == 2);
float se2f = sin(((_uvUvp.x + _uvUvp.y) * 8000.0));
(scc1 += (((4.99999987e-05 * se2f) * se1c) * (1.0 - smoothstep(0.200000003, 0.600000024, se1b))));
if (se24)
{
float se30 = smoothstep(4.0, 7.0, se1b);
float se31 = max((((1.39199996 + ((0.620000005 * abs((se1f - 0.0520000011))) * step(0.0520000011, se1f))) + (1.25 * max(0.0, (0.0520000011 - se1f)))) - se20), (0.00400000019 - se1f));
float se32 = (smoothstep(se21, (-se21), se31) * se30);
if ((se32 < 0.5))
{
if ((abs((se1f - 0.0160000008)) < 0.00899999961))
{
f_cuciCalzone(se18, (((0.0160000008 - se1f) * 1000.0) + 2.0), se20, se1b, se1c);
}
(scc1 += ((0.000600000028 * smoothstep(0.0164999999, 0.0149999997, se1f)) * se1c));
float se33 = ((se20 - 1.35500002) / 0.0780000016);
float se34 = floor((se33 + 0.5));
if ((se34 <= 0.0))
{
f_bottoncino(se18, vec2_ctor(se1e.x, ((se33 - se34) * 0.0780000016)), 0.0055999998, float3(0.74000001, 0.720000029, 0.660000026), se1c);
}
}
bool s13f3 = (!se2e);
if (s13f3)
{
(s13f3 = (!se1d));
}
if (s13f3)
{
float2 se35 = vec2_ctor((se1f - 0.0879999995), (se20 - 1.26199996));
float se36 = max((abs(se35.x) - 0.0460000001), max((se35.y - 0.0520000011), ((-0.0520000011 - se35.y) + ((0.00999999978 * abs(se35.x)) / 0.0460000001))));
float se37 = (se20 - (1.29200006 - (0.0120000001 * (1.0 - (abs(se35.x) / 0.0460000001)))));
if ((abs(se36) < 0.0120000001))
{
f_cuciCalzone(se18, ((-se36) * 1000.0), (se35.x + se35.y), se1b, se1c);
}
if ((se36 < 0.0))
{
(scc1 += (0.000699999975 * se1c));
if ((abs(se37) < 0.00999999978))
{
f_cuciCalzone(se18, (se37 * 1000.0), se35.x, se1b, se1c);
}
f_bottoncino(se18, (se35 - float2(0.0, 0.0370000005)), 0.00499999989, float3(0.74000001, 0.720000029, 0.660000026), se1c);
}
}
(se18 = lerp((se18 * (1.0 - (((0.419999987 * smoothstep(0.0130000003, 0.0, se31)) * (1.0 - se32)) * se30))), (se2d * 1.05999994), se32));
(scc1 += ((0.00159999996 * se32) * se1c));
}
else
{
bool s13f4 = (!se23);
if (s13f4)
{
(s13f4 = (abs((se20 - 1.39199996)) < 0.0120000001));
}
if (s13f4)
{
f_cuciCalzone(se18, ((1.39199996 - se20) * 1000.0), se1e.x, se1b, se1c);
}
}
if (se23)
{
if ((abs((se22 - 0.425000012)) < 0.0120000001))
{
f_cuciCalzone(se18, ((se22 - 0.425000012) * 1000.0), se1e.z, se1b, se1c);
}
if ((se22 > 0.425000012))
{
(scc1 += (0.000899999985 * se1c));
}
}
bool s13f5 = se2e;
if (s13f5)
{
(s13f5 = (!se23));
}
if (s13f5)
{
float se38 = (se1f - max(0.0, ((se20 - 1.16499996) * 0.419999987)));
float se39 = (lerp(0.178000003, 0.128000006, smoothstep(1.22000003, 1.44000006, se20)) - se1f);
float s13f6 = {0};
if (se24)
{
(s13f6 = min((se38 + ((0.000500000024 * step(se20, 1.16499996)) * 40.0)), se39));
}
else
{
(s13f6 = se39);
}
float se3a = s13f6;
float se3b = smoothstep((-se21), se21, se3a);
if ((se20 < 1.16499996))
{
(se3a = se39);
(se3b = smoothstep((-se21), se21, se3a));
}
float se3c = (abs((frac(((se1f + se20) * 95.0)) - 0.5)) * 2.0);
float se3d = (1.0 - smoothstep(1.5, 4.0, se1b));
float s13f7 = {0};
if (se24)
{
(s13f7 = ((0.860000014 + (0.219999999 * lerp(0.5, se3c, se3d))) + (0.159999996 * f_onde((se1e.xy * 300.0)))));
}
else
{
(s13f7 = 0.720000029);
}
float3 se3e = (se19 * s13f7);
(se18 = lerp((se18 * (1.0 - ((0.280000001 * smoothstep(-0.00999999978, 0.0, se3a)) * (1.0 - se3b)))), se3e, se3b));
float s13f8 = {0};
if (se24)
{
(s13f8 = ((9.99999975e-05 * se3c) * se3b));
}
else
{
(s13f8 = 0.0);
}
(scc1 += (((0.00209999993 * se3b) + s13f8) * se1c));
float s13f9 = {0};
if (se24)
{
(s13f9 = 0.899999976);
}
else
{
(s13f9 = 0.5);
}
(scbc = lerp(scbc, s13f9, se3b));
if ((se3b > 0.5))
{
if ((se3a < 0.0120000001))
{
f_cuciCalzone(se18, (se3a * 1000.0), se20, se1b, se1c);
}
if (se24)
{
bool s13fb = (se20 < 1.16499996);
if (s13fb)
{
(s13fb = (se1e.x > -0.00400000019));
}
bool s13fa = s13fb;
if (s13fa)
{
(s13fa = (se1e.x < 0.0120000001));
}
if (s13fa)
{
f_cuciCalzone(se18, ((se1e.x - 0.00200000009) * -1000.0), se20, se1b, se1c);
}
float se3f = ((se20 - 1.13999999) / 0.0480000004);
float se40 = floor((se3f + 0.5));
if ((se40 <= 0.0))
{
f_bottoncino(se18, vec2_ctor((se1e.x + 0.00600000005), ((se3f - se40) * 0.0480000004)), 0.00680000009, float3(0.460000008, 0.400000006, 0.300000012), se1c);
}
float se41 = ((se20 - 1.07500005) - (0.159999996 * (se1f - 0.0900000036)));
float se42 = (abs((se1f - 0.0920000002)) - 0.0359999985);
float se43 = max(se42, (abs(se41) - 0.00650000013));
(se18 = lerp(se18, ((se19 * 1.70000005) + 0.0120000001), smoothstep(se21, (-se21), se43)));
(se18 *= (1.0 - (0.5 * smoothstep((0.00219999999 + se21), 0.00079999998, abs(se43)))));
(scc1 += ((0.00079999998 * smoothstep(se21, (-se21), se43)) * se1c));
if ((se1e.x > 0.0))
{
float2 se44 = (vec2_ctor((se1f - 0.0939999968), (se20 - 1.09599996)) / float2(0.0149999997, 0.0140000004));
float se45 = max(((abs(se44.x) - 1.0) + (0.349999994 * se44.y)), max((-se44.y), ((se44.y - 1.0) + (0.5 * abs(sin((se44.x * 5.0)))))));
(se18 = lerp(se18, float3(0.720000029, 0.699999988, 0.660000026), smoothstep(0.0599999987, -0.0599999987, se45)));
}
}
else
{
float se46 = abs((se20 - 1.09500003));
(se18 = lerp(se18, (se19 * 1.04999995), smoothstep((0.0130000003 + se21), (0.0130000003 - se21), se46)));
if ((abs((se46 - 0.0130000003)) < 0.00800000038))
{
f_cuciCalzone(se18, ((0.0130000003 - se46) * 1000.0), se1e.x, se1b, se1c);
}
float se47 = max((abs((se1f - 0.0)) - 0.0140000004), (abs(se46) - 0.0170000009));
(se18 = lerp(se18, float3(0.400000006, 0.360000014, 0.280000001), smoothstep(se21, (-se21), (abs(se47) - 0.00219999999))));
}
}
if (se24)
{
float2 se48 = vec2_ctor(se1f, (se20 - 1.39999998));
float se49 = max((se1f - 0.0500000007), ((abs(se48.y) - 0.00700000022) - (0.300000012 * se1f)));
float se4a = (smoothstep(se21, (-se21), se49) * smoothstep(4.0, 7.0, se1b));
float3 se4b = (float3(0.300000012, 0.0219999999, 0.0350000001) * (0.75 + (0.5 * smoothstep(0.0, 0.0500000007, se1f))));
(se18 = lerp(se18, lerp(se4b, (se4b * 0.550000012), smoothstep(0.00899999961, 0.00600000005, se1f)), se4a));
(scc1 += ((0.00319999992 * se4a) * se1c));
(scbc = lerp(scbc, 0.460000008, se4a));
}
}
}
void f_cuoioGente(inout float3 se4d, in float se4e, in float se4f)
{
float3 se50 = _uvRest;
float3 se51 = {0.5, 0.430000007, 0.25};
float se52 = abs(se50.x);
float se53 = se50.y;
float se54 = max(0.00039999999, (se4e * 0.000600000028));
float se55 = (se50.z + 0.00400000019);
if ((se50.z > 0.0))
{
float se57 = max((se52 - 0.0719999969), (0.845000029 - se53));
bool s13fc = (abs(se57) < 0.0120000001);
if (s13fc)
{
(s13fc = (se53 < 0.964999974));
}
if (s13fc)
{
f_cuciCalzone(se4d, (se57 * -1000.0), (se53 + se50.x), se4e, se4f);
}
bool s13fd = (se57 < 0.0);
if (s13fd)
{
(s13fd = (se53 < 0.964999974));
}
if (s13fd)
{
(scc1 += (0.00120000006 * se4f));
}
f_bottoncino(se4d, vec2_ctor((se52 - 0.0599999987), (se53 - 0.948000014)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se4f);
f_bottoncino(se4d, vec2_ctor((se52 - 0.0599999987), (se53 - 0.861999989)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se4f);
{ for(int se58 = {0}; (se58 < 2); (se58++))
{
float2 s13fe = {0, 0};
if ((se58 == 0))
{
(s13fe = vec2_ctor(se52, (se53 - 0.90200001)));
}
else
{
(s13fe = vec2_ctor((se52 - 0.108000003), (se53 - 0.800000012)));
}
float2 se59 = s13fe;
float se5a = length(se59);
float se5b = atan_emu(se59.y, se59.x);
float se5c = (se5a - (0.0209999997 * (0.519999981 + (0.479999989 * abs(cos((se5b * 3.0)))))));
float se5d = (smoothstep(se54, (-se54), se5c) * (0.720000029 + ((0.280000001 * step(0.5, frac((se5a * 420.0)))) * (1.0 - smoothstep(1.0, 3.0, se4e)))));
float2 se5e = vec2_ctor((abs(se59.x) - 0.0379999988), ((se59.y + (0.100000001 * abs(se59.x))) - 0.00400000019));
float se5f = min((abs(se5e.y) - 0.00120000006), (length(vec2_ctor((mod_emu((se5e.x + 0.00600000005), 0.0120000001) - 0.00600000005), (abs(se5e.y) - 0.00549999997))) - 0.00319999992));
(se5d = max(se5d, (smoothstep(se54, (-se54), max(se5f, (abs(se5e.x) - 0.0170000009))) * float_ctor((se58 == 0)))));
(se4d = lerp(se4d, se51, (se5d * 0.850000024)));
(se4d = lerp(se4d, float3(0.449999988, 0.280000001, 0.0399999991), smoothstep((0.00549999997 + se54), (0.00549999997 - se54), se5a)));
(scc1 += ((0.00079999998 * se5d) * se4f));
}
}
}
if ((se52 > 0.100000001))
{
float se60 = abs(se55);
bool s13ff = (se60 < 0.0120000001);
if (s13ff)
{
(s13ff = (se53 > 0.560000002));
}
if (s13ff)
{
f_cuciCalzone(se4d, (se55 * 1000.0), se53, se4e, se4f);
}
float se61 = ((se53 - 0.5) / 0.0130000003);
float se62 = ((step(0.0, se61) * step(se61, 6.0)) * step(se60, 0.0109999999));
float se63 = abs((((abs((frac(se61) - 0.5)) * 2.0) * 0.0109999999) - se60));
(se4d = lerp(se4d, (se51 * 1.10000002), (se62 * smoothstep((0.00139999995 + se54), (0.00139999995 - se54), se63))));
(scc1 += (((0.00079999998 * se62) * smoothstep(0.00200000009, 0.00079999998, se63)) * se4f));
}
float se64 = smoothstep(0.449999988, 0.800000012, f_onde(((se50.xy * 14.0) + (se50.z * 9.0))));
(scbc = clamp((scbc - (0.159999996 * se64)), 0.379999995, 0.949999988));
(se4d *= (0.930000007 + (0.159999996 * se64)));
}
float3 f_mimeticaGente(in float3 se66, in float3 se67)
{
float3 se68 = _uvRest;
float2 se69 = vec2_ctor(((atan_emu(se68.x, (se68.z + 0.00999999978)) * 0.170000002) + (se68.x * 0.5)), se68.y);
float se6a = (f_onde((se69 * 90.0)) * 0.100000001);
float se6b = (f_onde((se69 * float2(13.0, 19.0))) + se6a);
float se6c = (f_onde(((se69 * float2(17.0, 24.0)) + 31.0)) + se6a);
float se6d = (f_onde(((se69 * float2(24.0, 33.0)) + 73.0)) + se6a);
float3 se6e = se66;
(se6e = lerp(se6e, ((se66 * 1.75) + float3(0.0299999993, 0.0260000005, 0.00600000005)), smoothstep(0.620000005, 0.63499999, se6c)));
(se6e = lerp(se6e, float3(0.0599999987, 0.0419999994, 0.0260000005), smoothstep(0.660000026, 0.675000012, se6b)));
return lerp(se6e, (se67 * 0.449999988), smoothstep(0.75999999, 0.774999976, se6d));
}
void f_divisaGente_int(inout float3 se70, in int se71, in float se72, in float se73)
{
float3 se74 = _uvRest;
float3 se75 = {0.519999981, 0.550000012, 0.579999983};
float se76 = abs(se74.x);
float se77 = se74.y;
float se78 = max(0.00039999999, (se72 * 0.000600000028));
float se79 = ((((se76 - 0.209999993) * 0.694999993) - ((se77 - 1.42799997) * 0.703000009)) + (se74.z * 0.149000004));
float se7a = (1.0 - smoothstep(2.0, 6.0, se72));
bool se7b = (_uvUvp.y > 0.644999981);
if ((se71 == 0))
{
float se7c = max((abs((se79 - 0.335000008)) - 0.0520000011), (abs((se74.z + 0.0120000001)) - 0.075000003));
float se7d = max((abs(((se77 - 1.40499997) + (0.25 * (se76 - 0.100000001)))) - 0.0280000009), (abs((se76 - 0.104999997)) - 0.0500000007));
float s1400 = {0};
if (se7b)
{
(s1400 = (smoothstep(se78, (-se78), se7c) * step(se74.z, 0.0199999996)));
}
else
{
float s1401 = {0};
if ((se74.z > 0.0))
{
(s1401 = 0.0);
}
else
{
(s1401 = smoothstep(se78, (-se78), se7d));
}
(s1400 = s1401);
}
float se7e = s1400;
float s1402 = {0};
if (se7b)
{
(s1402 = se79);
}
else
{
(s1402 = se77);
}
float se7f = s1402;
float se80 = (abs((frac((se7f * 72.0)) - 0.5)) * 2.0);
(se70 *= (1.0 - (((se7e * se7a) * 0.340000004) * smoothstep(0.720000029, 1.0, se80))));
(scc1 += (((se7e * 0.0013) * (1.0 - (se80 * se80))) * se73));
bool s1404 = se7b;
if (s1404)
{
(s1404 = (abs(se7c) < 0.00999999978));
}
bool s1403 = s1404;
if (s1403)
{
(s1403 = (se74.z < 0.0199999996));
}
if (s1403)
{
f_cuciCalzone(se70, ((-se7c) * 1000.0), se79, se72, se73);
}
bool s1405 = (!se7b);
if (s1405)
{
(s1405 = (se74.z > 0.0));
}
if (s1405)
{
float se81 = max((abs(((se76 - 0.0460000001) - (0.300000012 * (se77 - 1.46200001)))) - 0.00949999969), (abs((se77 - 1.46200001)) - 0.0160000008));
float se82 = smoothstep(se78, (-se78), se81);
(se70 = lerp(se70, (se75 * (0.720000029 + ((0.400000006 * step(0.5, frac(((se77 + se76) * 420.0)))) * se7a))), se82));
(scbd = lerp(scbd, 0.5, se82));
(scbc = lerp(scbc, 0.349999994, se82));
(scc1 += ((0.00120000006 * se82) * se73));
float2 se83 = vec2_ctor((se74.x - 0.0879999995), (se77 - 1.31900001));
float se84 = max((abs(se83.x) - 0.0460000001), (abs(se83.y) - 0.00850000046));
float se85 = smoothstep(se78, (-se78), se84);
(se70 = lerp(se70, (se70 * 0.449999988), se85));
float se86 = (((step(0.300000012, frac((se83.x * 150.0))) * step(0.349999994, f_caso(vec2_ctor(floor((se83.x * 150.0)), 2.0)))) * step(abs(se83.y), 0.00419999985)) * step(abs(se83.x), 0.0359999985));
(se70 = lerp(se70, float3(0.660000026, 0.660000026, 0.660000026), (((se85 * se86) * 0.800000012) * se7a)));
if ((abs(se84) < 0.00600000005))
{
f_cuciCalzone(se70, ((-se84) * 1000.0), (se83.x + se83.y), se72, se73);
}
}
}
else
{
float se87 = abs((se77 - 0.335000008));
float se88 = smoothstep((0.0135000004 + se78), (0.0135000004 - se78), se87);
(se70 = lerp(se70, (se75 * (0.860000014 + ((0.219999999 * step(0.5, frac((((se76 + se74.z) + se77) * 260.0)))) * se7a))), se88));
(scbc = lerp(scbc, 0.360000014, se88));
(scbb *= (1.0 - se88));
if ((abs((se87 - 0.0135000004)) < 0.00800000038))
{
f_cuciCalzone(se70, ((0.0135000004 - se87) * 1000.0), (se74.x + se74.z), se72, se73);
}
}
}
float f_coperto(in float3 se8d, in float se8e)
{
float se8f = abs(se8d.x);
float se90 = (((se8f - 0.209999993) * 0.694999993) - ((se8d.y - 1.42799997) * 0.703000009));
float se91 = (((se8f - 0.209999993) * 0.703000009) + ((se8d.y - 1.42799997) * 0.694999993));
bool s1406 = (se90 > 0.0149999997);
if (s1406)
{
(s1406 = (se91 > -0.115000002));
}
bool se92 = s1406;
bool s1407 = se92;
if (s1407)
{
(s1407 = (se8d.x < 0.0));
}
if (s1407)
{
return (se90 - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, se8e))));
}
if (se92)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, se8e)) - se90) - 0.0199999996);
}
float se93 = atan_emu(se8d.x, (-se8d.z));
float se94 = max(0.100000001, length(se8d.xz));
float se95 = smoothstep(0.860000014, 1.0, se8e);
float se96 = ((se8d.y - 0.800000012) / 0.720000029);
float se97 = lerp(0.620000005, 0.0, smoothstep((se96 - 0.100000001), (se96 + 0.219999999), (se95 * 1.25)));
float se98 = (3.14159989 - se97);
if ((se93 < 0.0))
{
return ((se93 + lerp(1.35000002, se98, smoothstep(0.200000003, 0.419999987, se8e))) * se94);
}
return ((lerp(-0.400000006, se98, smoothstep(0.300000012, 0.839999974, se8e)) - se93) * se94);
}
void f_copreVia_int_int(in int se9a, in int se9b)
{
if ((_uvPortato > 0.5))
{
bool s1408 = (_uvCopre.y < 0.999000013);
if (s1408)
{
(s1408 = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s1408)
{
discard;
}
return;
}
bool s1410 = (_uvCopre.y > 0.00999999978);
if (s1410)
{
(s1410 = (_uvCopre.w > 0.5));
}
bool s140f = s1410;
if (s140f)
{
(s140f = (se9b != 8));
}
bool s140e = s140f;
if (s140e)
{
(s140e = (se9b != 20));
}
bool s140d = s140e;
if (s140d)
{
(s140d = (se9b != 6));
}
bool s140c = s140d;
if (s140c)
{
(s140c = (se9a != 3));
}
bool s140b = s140c;
if (s140b)
{
(s140b = (se9a != 12));
}
bool s140a = s140b;
if (s140a)
{
bool s1411 = (_uvChi.x > 24.5);
if (s1411)
{
(s1411 = (_uvChi.x < 44.5));
}
(s140a = (!s1411));
}
bool s1409 = s140a;
if (s1409)
{
bool s1412 = (_uvChi.x > 44.5);
if (s1412)
{
(s1412 = (_uvChi.x < 49.5));
}
(s1409 = (!s1412));
}
if (s1409)
{
float se9c = abs(_uvRest.x);
float se9d = (((se9c - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float se9e = (((se9c - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s1413 = (se9d > 0.0149999997);
if (s1413)
{
(s1413 = (se9e > -0.115000002));
}
bool se9f = s1413;
bool s1415 = {0};
if (se9f)
{
(s1415 = (se9d < 0.460000008));
}
else
{
bool s1416 = (_uvRest.y > 0.899999976);
if (s1416)
{
bool s1417 = (_uvRest.y < 1.42499995);
if ((!s1417))
{
bool s1418 = (se9c > 0.104999997);
if (s1418)
{
(s1418 = (_uvRest.y < 1.52999997));
}
(s1417 = s1418);
}
(s1416 = s1417);
}
(s1415 = s1416);
}
bool s1414 = s1415;
if (s1414)
{
(s1414 = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s1414)
{
discard;
}
}
bool s141a = (_uvCopre.x > 0.75);
if (s141a)
{
bool s141b = (se9b == 20);
if ((!s141b))
{
bool s141c = (_uvChi.x > 34.5);
if (s141c)
{
(s141c = (_uvChi.x < 39.5));
}
(s141b = s141c);
}
(s141a = s141b);
}
bool s1419 = s141a;
if (s1419)
{
(s1419 = (_uvRest.y > 1.51999998));
}
if (s1419)
{
float2 sea0 = (_uvRest.yz - float2(1.53999996, 0.0160000008));
float sea1 = atan_emu(sea0.x, sea0.y);
float sea2 = pow(min(1.0, (abs(_uvRest.x) / (0.108000003 + (_uvCopre.z * 0.600000024)))), 1.61300004);
float sea3 = ((lerp(0.284000009, 0.128000006, smoothstep(1.5, 3.51999998, sea1)) + _uvCopre.z) * pow(max(0.0, (1.0 - (sea2 * sea2))), 0.289999992));
if ((sea1 < -0.600000024))
{
(sea1 += 6.28318024);
}
bool s141d = (sea1 > 1.25999999);
if (s141d)
{
(s141d = (length(sea0) > (sea3 - 0.00700000022)));
}
if (s141d)
{
discard;
}
}
bool s1421 = (_uvCopre.x > 0.819999993);
if (s1421)
{
(s1421 = (se9b == 20));
}
bool s1420 = s1421;
if (s1420)
{
(s1420 = (_uvChi.x < 9.5));
}
bool s141f = s1420;
if (s141f)
{
(s141f = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s141e = s141f;
if (s141e)
{
(s141e = (_uvRest.y > 1.39999998));
}
if (s141e)
{
discard;
}
}
float f_cas3(in float3 sea5)
{
(sea5 = frac((sea5 * float3(0.103100002, 0.103, 0.0973000005))));
(sea5 += dot(sea5, (sea5.yxz + 33.3300018)));
return frac(((sea5.x + sea5.y) * sea5.z));
}
float f_grumi(in float3 sea7)
{
float3 sea8 = floor(sea7);
float3 sea9 = frac(sea7);
(sea9 = ((sea9 * sea9) * (3.0 - (2.0 * sea9))));
float2 seaa = {0.0, 1.0};
return lerp(lerp(lerp(f_cas3(sea8), f_cas3((sea8 + seaa.yxx)), sea9.x), lerp(f_cas3((sea8 + seaa.xyx)), f_cas3((sea8 + seaa.yyx)), sea9.x), sea9.y), lerp(lerp(f_cas3((sea8 + seaa.xxy)), f_cas3((sea8 + seaa.yxy)), sea9.x), lerp(f_cas3((sea8 + seaa.xyy)), f_cas3((sea8 + seaa.yyy)), sea9.x), sea9.y), sea9.z);
}
float f_fiocco(in float3 seac, in float sead)
{
float3 seae = floor(seac);
float3 seaf = (frac(seac) - 0.5);
float seb0 = f_cas3((seae + 7.0));
float3 seb1 = ((vec3_ctor(f_cas3((seae + 11.0)), f_cas3((seae + 23.0)), f_cas3((seae + 37.0))) - 0.5) * 0.5);
float s1422 = {0};
if ((seb0 < sead))
{
(s1422 = smoothstep((0.119999997 + ((0.25999999 * seb0) / max(sead, 0.00999999978))), 0.0599999987, length((seaf - seb1))));
}
else
{
(s1422 = 0.0);
}
return s1422;
}
float4 f_tinta(in float seb3)
{
float4 seb4 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + seb3) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(seb4.xyz = pow(seb4.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return seb4;
}
float4 f_cella_int(in int seb6)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(seb6, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 seb8)
{
float seb9 = (abs(seb8.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - seb8.y)) / 0.800000012)));
float seba = ((seb8.y - (0.289999992 * seb9)) + ((0.159999996 * seb8.z) * sign(seb8.x)));
float sebb = ((seb8.y - (0.439999998 * seb9)) + (0.150000006 * seb8.z));
float sebc = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((seba - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((seba - 0.259000003))))));
float sebd = smoothstep(-0.0599999987, 0.0799999982, seb9);
return (((smoothstep(0.140000001, 0.180000007, seb8.y) * sebc) + ((0.00219999999 * sebd) * (1.0 - smoothstep(0.0, 0.0820000023, abs((sebb - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * sebd))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((seb8.y + (0.430000007 * seb9)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 sebf)
{
float sec0 = abs(sebf.x);
float s1423 = {0};
if ((sebf.x < 0.0))
{
(s1423 = -1.0);
}
else
{
(s1423 = 1.0);
}
float sec1 = s1423;
float sec2 = (f_storto((sebf * 0.800000012)) + (0.349999994 * sec1));
float3 sec3 = (vec3_ctor(sec0, sebf.yz) - float3(0.209999993, 1.42799997, 0.0));
float sec4 = dot(sec3, float3(0.694999993, -0.703000009, 0.149000004));
float sec5 = smoothstep(0.165000007, 0.234999999, (sec0 - (max(0.0, (sebf.y - 1.39999998)) * 0.5)));
float s1424 = {0};
if ((sebf.z > 0.0))
{
(s1424 = 1.0);
}
else
{
(s1424 = -0.699999988);
}
float sec6 = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, sebf.y)) * smoothstep(1.24000001, 1.08000004, sebf.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, sec0)))) * f_cresta((((sebf.y + ((0.180000007 * sec0) * s1424)) / 0.0719999969) + (0.449999988 * sec2))));
float sec7 = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, sec4)) * smoothstep(0.5, 0.439999998, sec4)) * f_cresta((((sec4 + (0.0299999993 * sin((atan_emu(sec3.z, (sec3.x + sec3.y)) + sec1)))) / 0.0659999996) + (0.400000006 * sec2))));
return lerp(sec6, sec7, sec5);
}
float f_viva_int(in int sec9, in float seca)
{
int s1425 = {0};
if ((_uvRest.x < 0.0))
{
(s1425 = 1);
}
else
{
(s1425 = 0);
}
int secb = s1425;
float3 secc = _uvRest;
if ((sec9 == 3))
{
float4 secd = f_cella_int((212 + secb));
float4 sece = f_cella_int((194 + secb));
float s1426 = {0};
bool s1427 = (_uvChi.x > 24.5);
if (s1427)
{
(s1427 = (_uvChi.x < 29.5));
}
if (s1427)
{
(s1426 = f_pGamba_float4(secc, vec4_ctor(sece.xyz, (sece.w * (1.0 - (0.850000024 * smoothstep(10.0, 14.0, length(_uvViewPosition)))))), seca));
}
else
{
(s1426 = 0.0);
}
return ((f_pSnodo(secc, sece.xyz, normalize((sece.xyz - secd.xyz)), f_cella_int((210 + secb)).xyz, sece.w, 0.0799999982, seca) + (f_pAnca_float4(secc, secd, seca) * smoothstep(0.860000014, 0.800000012, secc.y))) + s1426);
}
float4 secf = f_cella_int((196 + secb));
float4 sed0 = f_cella_int((192 + secb));
float sed1 = abs(secc.x);
float sed2 = {0.0};
if ((sed1 > 0.25))
{
(sed2 = (f_pSnodo(secc, sed0.xyz, normalize((sed0.xyz - secf.xyz)), f_cella_int((208 + secb)).xyz, sed0.w, 0.0579999983, seca) * smoothstep(0.25, 0.289999992, sed1)));
}
if ((sed1 < 0.340000004))
{
(sed2 += ((f_pSpalla_float4(secc, secf, seca) * smoothstep(0.340000004, 0.289999992, sed1)) + (f_pVita_float4(secc, f_cella_int(214), seca) * smoothstep(0.239999995, 0.200000003, sed1))));
}
return sed2;
}
float4 f_grezza(in float sed4)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((sed4 + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 sed6)
{
return pow(sed6.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 sed8)
{
float3 sed9 = frac((vec3_ctor(sed8.xyx) * 0.103100002));
(sed9 += dot(sed9, (sed9.yzx + 33.3300018)));
return frac(((sed9.x + sed9.y) * sed9.z));
}
float f_onde(in float2 sedb)
{
float2 sedc = floor(sedb);
float2 sedd = frac(sedb);
(sedd = ((sedd * sedd) * (3.0 - (2.0 * sedd))));
return lerp(lerp(f_caso(sedc), f_caso((sedc + float2(1.0, 0.0))), sedd.x), lerp(f_caso((sedc + float2(0.0, 1.0))), f_caso((sedc + float2(1.0, 1.0))), sedd.x), sedd.y);
}
float f_norve(in float2 sedf)
{
float2 see0 = floor((abs((frac(sedf) - 0.5)) * 17.0));
float see1 = (see0.x + see0.y);
float see2 = (((step(see1, 7.5) * step(0.5, abs((see0.x - see0.y)))) * step(1.5, abs((see1 - 4.0)))) + step(see1, 0.5));
return clamp((see2 + (step(abs((see1 - 8.0)), 0.400000006) * step(see0.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int see4, in float2 see5, in float2 see6, in float see7)
{
float2 see8 = (((see5 - see6) / vec2_ctor(see7, (see7 * 0.125))) + 0.5);
float2 see9 = vec2_ctor(((see8.x + float_ctor_int((see4 % 2))) * 0.5), (1.0 - (((float_ctor_int((see4 / 2)) + 1.0) - see8.y) / 16.0)));
float2 seea = (float2(0.5, 0.0625) * (1.0 - _uuPassoStampa));
float2 seeb = gl_texture2DGrad(_uscritte, see9, (ddx(see8) * seea), (ddy(see8) * seea)).xy;
float2 s1428 = {0, 0};
bool s142b = (see8.x < 0.0);
if ((!s142b))
{
(s142b = (see8.x > 1.0));
}
bool s142a = s142b;
if ((!s142a))
{
(s142a = (see8.y < 0.0299999993));
}
bool s1429 = s142a;
if ((!s1429))
{
(s1429 = (see8.y > 0.970000029));
}
if (s1429)
{
(s1428 = float2(0.0, 0.0));
}
else
{
(s1428 = seeb);
}
return s1428;
}
float3 f_fibraCapelli(in float seed, in float seee, in float seef, in float sef0, in float sef1, in float sef2)
{
float sef3 = (seef * 2.39996004);
float sef4 = sin((sef3 + (seee * (5.30000019 + (3.9000001 * sef1)))));
float sef5 = (((seed * sef2) * (1.60000002 + (frac((seef * 0.617999971)) * 0.600000024))) + (sef4 * 0.340000004));
float sef6 = (fwidth(sef5) * exp2(_uuScarto));
float sef7 = (sef0 * (1.0 - smoothstep(0.180000007, 0.639999986, sef6)));
if ((sef7 < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float sef8 = (1.0 - smoothstep(0.064000003, 0.239999995, sef6));
float sef9 = ((sef5 * 6.28318501) + sef3);
float sefa = sin(sef9);
float sefb = sin(((2.71000004 * sef9) + (seee * 2.5999999)));
float sefc = (((sefa * 0.209999993) + ((sef8 * 0.104999997) * sefb)) * sef7);
return vec3_ctor((1.0 + sefc), (sef7 * ((0.239999995 * cos(sef9)) + ((sef8 * 0.0900000036) * sefb))), (sef7 * ((0.270000011 * sef4) + (0.159999996 * sefa))));
}
float3 f_irideGente(in float3 sefe, in float3 seff, in float2 sf00, in float sf01, in float sf02)
{
float2 sf03 = (sf00 - float2(0.262699991, 0.932200015));
float sf04 = length(sf03);
float sf05 = dot(sefe, float3(0.330000013, 0.330000013, 0.330000013));
float sf06 = (1.0 - smoothstep(1.70000005, 5.0, sf01));
float3 sf07 = (lerp(vec3_ctor(dot(seff, float3(0.300000012, 0.550000012, 0.150000006))), seff, 0.860000014) * ((sf05 * 3.0) + 0.0700000003));
float sf08 = max(length((fwidth(sf03) * exp2(_uuScarto))), 9.99999975e-05);
bool s142c = (sf06 > 0.00999999978);
if (s142c)
{
(s142c = (sf04 < 0.0219999999));
}
if (s142c)
{
float sf09 = (0.5 + (0.5 * clamp((sf03.y * 53.0), -1.0, 1.0)));
float sf0a = (1.0 - smoothstep(0.000449999992, 0.0027999999, sf08));
float sf0b = atan_emu(sf03.y, (sf03.x + 9.99999997e-07));
float sf0c = ((sf0b * 41.0) + (2.0 * sin(((11.0 * sf0b) + (sf04 * 360.0)))));
float sf0d = ((0.189999998 * sin(sf0c)) + (0.109999999 * sin(((65.0 * sf0b) + (sf04 * 437.0)))));
float sf0e = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sf04 - 0.0109999999) + (0.0013 * sin((sf0b * 14.0)))))));
(sf07 *= (1.0 + (sf06 * (((sf09 - 0.5) * 0.340000004) + (sf0a * (sf0d + (0.109999999 * sf0e)))))));
}
float sf0f = smoothstep(0.0219999999, 0.0599999987, abs(sf03.x));
float3 sf10 = (sefe * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), sf0f));
(sefe = lerp(sf10, sf07, (1.0 - smoothstep(0.0175000001, 0.0205000006, sf04))));
(sefe = lerp(sefe, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sf04))));
(sefe *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sf04) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sf04)))));
(sefe *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, sf03.y)) * lerp(1.0, 0.720000029, sf0f)));
return (sefe * (1.0 - ((0.270000011 * sf06) * smoothstep(0.129999995, 0.5, sf02))));
}
void f_arcoGente(in float2 sf12, in float sf13, in float sf14, in float sf15, inout float sf16, inout float sf17, inout float sf18)
{
float2 sf19 = (vec2_ctor(abs((sf12.x - 0.5)), sf12.y) * 1024.0);
float sf1a = max((fwidth(sf19.x) * exp2(_uuScarto)), (fwidth(sf19.y) * exp2(_uuScarto)));
bool s142e = (sf19.y < 192.0);
if ((!s142e))
{
(s142e = (sf19.y > 338.0));
}
bool s142d = s142e;
if ((!s142d))
{
(s142d = (sf19.x > 153.0));
}
if (s142d)
{
return;
}
float sf1b = ((1.0 - smoothstep(1.39999998, 4.30000019, sf15)) * (1.0 - smoothstep(1.20000005, 4.0, sf1a)));
if ((sf1b < 0.00100000005))
{
return;
}
float sf1c = (smoothstep(13.0, 38.0, sf19.x) * (1.0 - smoothstep(95.0, 126.0, sf19.x)));
float sf1d = (sf19.x - 71.0);
float sf1e = ((sf19.y - 253.0) - ((0.00600000005 * sf1d) * sf1d));
float sf1f = ((1.0 - smoothstep(2.0, 10.0, abs(sf1e))) * sf1c);
float sf20 = ((sf19.y - 274.0) - ((0.00999999978 * sf1d) * sf1d));
float sf21 = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sf20))) * sf1c);
float sf22 = smoothstep(0.25, 4.0, abs(sf13));
float sf23 = (sf19.x - 109.0);
float sf24 = (smoothstep(95.0, 114.0, sf19.x) * (1.0 - smoothstep(119.0, 150.0, sf19.x)));
float sf25 = (sf19.y - 296.0);
float sf26 = (sf24 * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sf25 - (0.439999998 * sf23))), abs(((sf25 + (0.239999995 * sf23)) + 5.0))))));
float sf27 = ((((1.0 - smoothstep(1.0, 4.0, abs(((sf19.x - 10.0) - ((sf19.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sf19.y)) * (1.0 - smoothstep(247.0, 266.0, sf19.y))) * smoothstep(0.100000001, 2.0, (-sf13)));
float sf28 = (((0.550000012 * sf21) + (sf26 * ((0.360000014 * sf14) + (0.639999986 * sf22)))) + (sf27 * 0.819999993));
(sf16 += (sf1b * ((0.000319999992 * sf1f) - (0.000239999994 * sf28))));
(sf17 += (sf1b * ((0.0759999976 * sf1f) - (0.0340000018 * sf21))));
(sf18 *= (1.0 - ((0.0799999982 * sf1b) * sf28)));
}
float f_peli(in float2 sf2b, in float sf2c)
{
float2 sf2d = floor(sf2b);
float2 sf2e = frac(sf2b);
float sf2f = {0.0};
{ for(int sf30 = {-1}; (sf30 < 2); (sf30++))
{
{ for(int sf31 = {-1}; (sf31 < 1); (sf31++))
{
float2 sf32 = vec2_ctor(float_ctor_int(sf30), float_ctor_int(sf31));
float2 sf33 = (sf2d + sf32);
if ((f_caso((sf33 + 3.0)) > sf2c))
{
continue;
}
float2 sf34 = ((sf2e - sf32) - vec2_ctor(f_caso(sf33), (f_caso((sf33 + 17.0)) * 0.600000024)));
float sf35 = sf34.y;
bool s142f = (sf35 < 0.0);
if ((!s142f))
{
(s142f = ((sf35 > 1.10000002) + false));
}
if (s142f)
{
continue;
}
float sf36 = ((f_caso((sf33 + 31.0)) - 0.5) * 0.899999976);
(sf2f = (max(sf2f, smoothstep((0.100000001 * (1.14999998 - sf35)), (0.0299999993 * (1.14999998 - sf35)), abs((sf34.x - ((sf36 * sf35) * sf35))))) + 0.0));
}
}
}
}
return sf2f;
}
float f_segmento(in float2 sf38, in float2 sf39, in float2 sf3a)
{
float2 sf3b = (sf38 - sf39);
float2 sf3c = (sf3a - sf39);
return length((sf3b - (sf3c * clamp((dot(sf3b, sf3c) / dot(sf3c, sf3c)), 0.0, 1.0))));
}
float3 f_grana(in float2 sf3e)
{
float2 sf3f = ((sf3e * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sf40 = ddx(sf3e);
float2 sf41 = ddy(sf3e);
float2 sf42 = abs(((frac(sf3f) * 2.0) - 1.0));
float3 sf43 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf42.x)), (0.0199999996 + (0.129999995 * sf42.y)), 0.0), (sf40 * float2(1.44000006, 1.20000005)), (sf41 * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sf3f = ((sf3e * float2(2.0999999, 11.0)) + 0.370000005));
(sf42 = abs(((frac(sf3f) * 2.0) - 1.0)));
float3 sf44 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf42.x)), (0.0199999996 + (0.129999995 * sf42.y)), 1.0), (sf40 * float2(3.79999995, 2.9000001)), (sf41 * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sf43, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sf44, 0.550000012, 1.5), 0.419999987));
}
void f_stoffaBagno(inout float3 sf46, in float sf47)
{
float3 sf48 = _uvRest;
float sf49 = (_uvUvp.x * 0.0500000007);
float4 sf4b = f_grezza(50.0);
float3 sf4c = f_lin_float4(sf4b);
float3 sf4d = f_lin_float4(f_grezza(51.0));
bool s1430 = (sf48.y > 1.33500004);
if ((!s1430))
{
bool s1431 = (sf48.z < 0.0);
if (s1431)
{
(s1431 = (sf48.y > 1.26400006));
}
(s1430 = s1431);
}
bool sf4e = s1430;
if (sf4e)
{
(sf49 = min(sf49, 0.00300000003));
}
float s1432 = {0};
if ((sf48.y < 1.10000002))
{
(s1432 = (atan_emu(sf48.x, sf48.z) * 0.150000006));
}
else
{
(s1432 = (atan_emu(sf48.x, sf48.z) * 0.135000005));
}
float sf4f = s1432;
float sf50 = (sf48.y + (0.00109999999 * sin(((sf48.x * 60.0) + 1.0))));
float sf51 = (max((fwidth(sf4f) * exp2(_uuScarto)), (fwidth(sf50) * exp2(_uuScarto))) * 1000.0);
float sf52 = ((abs((frac((sf50 / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sf53 = max((fwidth(sf50) * exp2(_uuScarto)), 0.000199999995);
float s1433 = {0};
if (sf4e)
{
(s1433 = 0.0);
}
else
{
(s1433 = 1.0);
}
float sf54 = ((smoothstep((-sf53), sf53, sf52) * step(0.5, sf4b.w)) * s1433);
(sf46 = lerp(sf4c, sf4d, sf54));
float sf55 = (1.0 - smoothstep(0.349999994, 1.10000002, sf51));
float sf56 = ((sin(((sf4f * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sf57 = ((sin((((sf50 * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sf4f * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sf46 *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sf56)) + (0.0500000007 * sf57)), sf55));
(scc1 += (((sf56 * 9.99999975e-05) + (sf57 * 3.9999999e-05)) * sf55));
float sf58 = max((fwidth(sf49) * exp2(_uuScarto)), 0.000119999997);
float s1434 = {0};
if (sf4e)
{
(s1434 = 0.0);
}
else
{
(s1434 = 1.0);
}
float sf59 = (smoothstep((0.00680000009 + sf58), (0.00680000009 - sf58), sf49) * s1434);
(sf46 = lerp(sf46, (sf4c * 0.939999998), sf59));
float s1435 = {0};
if (sf4e)
{
(s1435 = 0.0);
}
else
{
(s1435 = 1.0);
}
(scc1 += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sf49)) * s1435));
float sf5a = (1.0 - smoothstep(0.000199999995, 0.000699999975, (fwidth(sf49) * exp2(_uuScarto))));
float sf5b = (step(0.319999993, frac((((sf4f + sf50) * 1000.0) / 2.5999999))) * sf5a);
if ((!sf4e))
{
float sf5c = smoothstep(0.000380000012, 0.000180000003, abs((sf49 - 0.00520000001)));
float sf5d = smoothstep(0.000380000012, 0.000180000003, abs((sf49 - 0.00359999994)));
(sf46 = lerp(sf46, min(float3(1.0, 1.0, 1.0), ((sf4c * 1.25) + 0.0299999993)), ((max(sf5c, sf5d) * sf5b) * 0.800000012)));
(scc1 -= ((max(sf5c, sf5d) * 0.000159999996) * sf5a));
(sf46 *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sf49 - 0.00700000022))))));
}
float s1436 = {0};
if (sf4e)
{
(s1436 = 0.0);
}
else
{
(s1436 = 1.0);
}
float sf5e = (((f_onde(vec2_ctor((sf4f * 34.0), (sf50 * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sf49)) * s1436);
(scc1 += (sf5e * 0.000699999975));
(sf46 *= (1.0 + (sf5e * 0.100000001)));
float4 sf5f = f_grezza(54.0);
(scbc = lerp(0.620000005, 0.400000006, sf5f.x));
(sf46 *= (1.0 - (0.159999996 * sf5f.x)));
(scbe = 1.0);
(scbb = 1.0);
(scbf = 0.119999997);
}
void f_pelleNuda(inout float3 sf61, in float sf62)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sf61, sf62);
return;
}
float4 sf63 = f_grezza(54.0);
bool sf64 = (sf63.w > 0.5);
float3 sf65 = _uvRest;
float sf66 = abs(sf65.x);
float sf67 = (1.0 - smoothstep(3.0, 7.0, sf62));
float s1437 = {0};
if ((sf65.x < 0.0))
{
(s1437 = -1.0);
}
else
{
(s1437 = 1.0);
}
float sf68 = s1437;
bool s1438 = ((sf66 - (max(0.0, (sf65.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s1438)
{
(s1438 = (sf65.y > 0.949999988));
}
bool sf69 = s1438;
float3 sf6a = (vec3_ctor(sf66, sf65.y, sf65.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sf6b = (vec3_ctor(sf66, sf65.y, sf65.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sf6c = {0.720000029, -0.693000019, 0.0219999999};
float3 sf6d = {0.633000016, -0.680000007, 0.370000005};
float sf6e = min(0.28580001, dot(sf6a, sf6c));
float sf6f = max(0.0, dot(sf6b, sf6d));
float3 sf70 = (sf6a - (sf6c * sf6e));
(sf6b -= (sf6d * sf6f));
if ((dot(sf6b, sf6b) < dot(sf70, sf70)))
{
(sf70 = sf6b);
(sf6e = (0.28580001 + sf6f));
}
float sf71 = atan_emu(dot(sf70, float3(0.711000025, 0.703000009, 0.0)), sf70.z);
float2 s1439 = {0, 0};
if (sf69)
{
(s1439 = vec2_ctor((sf71 * 0.0450000018), sf6e));
}
else
{
float2 s143a = {0, 0};
if ((sf65.y < 0.800000012))
{
(s143a = vec2_ctor((atan_emu((sf66 - 0.100000001), sf65.z) * 0.0599999987), sf65.y));
}
else
{
(s143a = vec2_ctor((atan_emu(sf65.x, sf65.z) * 0.159999996), sf65.y));
}
(s1439 = s143a);
}
float2 sf72 = s1439;
float s143b = {0};
if (sf69)
{
(s143b = smoothstep(0.547999978, 0.469999999, sf6e));
}
else
{
(s143b = 1.0);
}
float s143c = {0};
bool s143d = (sf65.y > 1.39999998);
if (s143d)
{
(s143d = (!sf69));
}
if (s143d)
{
(s143c = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sf65.z)) * 0.340000004)) - sf65.y)));
}
else
{
(s143c = 1.0);
}
float sf73 = (s143b * s143c);
float sf74 = f_onde(((sf65.xy * 21.0) + (sf65.z * 17.0)));
float sf75 = f_onde(((sf72 * 260.0) + 3.0));
float sf76 = (f_onde(((sf65.xy * 95.0) + (sf65.z * 60.0))) - 0.5);
(sf61 *= (1.0 + (sf76 * float3(0.0500000007, 0.109999999, 0.109999999))));
(sf61 *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sf74));
(sf61 *= (0.985000014 + (0.0299999993 * sf75)));
float sf77 = {0.0};
if (sf69)
{
float s1536 = (((sf6e - 0.287999988) + (0.0199999996 * (sf74 - 0.5))) / 0.0260000005);
(sf77 = (((0.800000012 * exp((-(s1536 * s1536)))) * smoothstep(-0.200000003, -0.949999988, cos(sf71))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sf6e))));
}
else
{
if ((sf65.y < 0.800000012))
{
float s1537 = ((sf65.y - 0.5) / 0.0350000001);
(sf77 = (exp((-(s1537 * s1537))) * smoothstep(0.0, 0.0599999987, sf65.z)));
}
else
{
float s1538 = ((sf65.y - 1.44000006) / 0.0350000001);
(sf77 = (((0.550000012 * exp((-(s1538 * s1538)))) * smoothstep(0.0, 0.0500000007, sf65.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sf66)) * smoothstep(1.39999998, 1.46000004, sf65.y))));
}
}
(sf61 = lerp(sf61, (sf61 * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sf77 * sf73), 0.0, 1.0) * 0.550000012)));
{
float sf78 = (smoothstep(0.170000002, 0.25, (sf66 - (max(0.0, (sf65.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sf65.y));
float sf79 = lerp(sf65.x, (sf68 * (sf66 - 0.100000001)), smoothstep(0.879999995, 0.720000029, sf65.y));
float sf7a = smoothstep(0.349999994, 0.649999976, (abs(sf65.z) / ((abs(sf65.z) + (abs(sf79) * 0.75)) + 9.99999975e-05)));
float sf7b = dot(sf70, float3(0.711000025, 0.703000009, 0.0));
float sf7c = smoothstep(0.349999994, 0.649999976, (abs(sf7b) / ((abs(sf7b) + abs(sf70.z)) + 9.99999975e-05)));
float3 sf7d = {1.0, 1.0, 1.0};
if ((sf78 < 0.995000005))
{
(sf7d = lerp(f_grana(vec2_ctor(((sf65.z * 1.01999998) + 3.0), sf65.y)), f_grana(vec2_ctor(sf65.x, sf65.y)), sf7a));
}
if ((sf78 > 0.00499999989))
{
(sf7d = lerp(sf7d, lerp(f_grana(vec2_ctor((sf7b + 1.70000005), sf6e)), f_grana(vec2_ctor((sf70.z + 0.600000024), sf6e)), sf7c), sf78));
}
{
float3 sf7e = cross(ddx(sf65), ddy(sf65));
float sf7f = (smoothstep(0.620000005, 0.860000014, (abs(sf7e.y) / max(length(sf7e), 9.99999972e-10))) * step(1.36000001, sf65.y));
if ((sf7f > 0.00999999978))
{
(sf7d = lerp(sf7d, f_grana(vec2_ctor((sf65.x + 5.0), sf65.z)), sf7f));
}
}
(sf61 *= lerp(float3(1.0, 1.0, 1.0), sf7d, sf73));
}
float s143e = {0};
if ((_uvCav > -5.0))
{
(s143e = _uvCav);
}
else
{
(s143e = 0.0);
}
float sf80 = (s143e * sf73);
(scbe = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sf80))));
(sf61 = lerp(sf61, (sf61 * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sf80) * 0.5)));
(scbc = (0.560000002 + (0.0799999982 * sf74)));
bool s1440 = (!sf69);
if (s1440)
{
(s1440 = (sf65.y > 0.949999988));
}
bool s143f = s1440;
if (s143f)
{
(s143f = (sf65.z > 0.0));
}
bool sf81 = s143f;
if (sf81)
{
float2 sf82 = vec2_ctor(sf65.x, (sf65.y - 1.06200004));
float sf83 = length((sf82 * float2(1.25, 0.800000012)));
float sf84 = (smoothstep(0.00850000046, 0.00200000009, length(((sf82 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, sf83));
(scc1 -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, sf83)));
(scc1 += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((sf83 - 0.0104999999)))) * step(1.06200004, sf65.y)));
(sf61 *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (sf84 * 0.800000012)));
(scbe *= (1.0 - (0.449999988 * sf84)));
}
bool s1441 = (sf81 && sf64);
if (s1441)
{
(s1441 = (sf63.y < 0.5));
}
if (s1441)
{
float sf85 = length(vec2_ctor((sf66 - 0.0979999974), (sf65.y - 1.29299998)));
float sf86 = (sf85 + (0.00159999996 * (f_onde((sf65.xy * 900.0)) - 0.5)));
(sf61 = lerp(sf61, (sf61 * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, sf86) * 0.800000012)));
(scc1 += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, sf85)));
}
if ((sf67 > 0.00999999978))
{
float2 sf87 = (sf72 * 1150.0);
float sf88 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(sf87.x) * exp2(_uuScarto)), (fwidth(sf87.y) * exp2(_uuScarto)))));
if ((sf88 > 0.00999999978))
{
float2 sf89 = floor(sf87);
float2 sf8a = ((frac(sf87) - 0.5) - ((vec2_ctor(f_caso(sf89), f_caso((sf89 + 5.0))) - 0.5) * 0.600000024));
float sf8b = (smoothstep(0.360000014, 0.0500000007, length(sf8a)) * (0.300000012 + (0.699999988 * f_caso((sf89 + 11.0)))));
(scc1 -= ((sf8b * 4.99999987e-05) * sf88));
(sf61 *= (1.0 - ((0.100000001 * sf8b) * sf88)));
(scc1 += (((f_onde((sf72 * 1900.0)) - 0.5) * 5.99999985e-05) * sf88));
}
{
float2 sf8c = (sf72 * 62.0);
float2 sf8d = floor(sf8c);
float2 sf8e = ((frac(sf8c) - 0.5) - ((vec2_ctor(f_caso((sf8d + 2.0)), f_caso((sf8d + 8.0))) - 0.5) * 0.699999988));
float sf8f = (step(0.930000007, f_caso((sf8d + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(sf8e) * (1.20000005 + f_caso((sf8d + 4.0))))));
(sf61 = lerp(sf61, (sf61 * float3(0.419999987, 0.300000012, 0.25999999)), (((sf8f * sf67) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, ((fwidth(sf8c.x) * exp2(_uuScarto)) * 4.0))))));
float2 sf90 = (sf72 * 210.0);
float2 sf91 = floor(sf90);
float2 sf92 = ((frac(sf90) - 0.5) - ((vec2_ctor(f_caso((sf91 + 2.0)), f_caso((sf91 + 8.0))) - 0.5) * 0.600000024));
float s1442 = {0};
bool s1443 = sf69;
if ((!s1443))
{
(s1443 = (sf65.y > 1.29999995));
}
if (s1443)
{
(s1442 = 1.0);
}
else
{
(s1442 = 0.200000003);
}
float sf93 = (((step(0.800000012, f_caso((sf91 + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(sf92))) * smoothstep(0.5, 0.75, f_onde(((sf65.xy * 13.0) + 4.0)))) * s1442);
(sf61 = lerp(sf61, (sf61 * float3(0.779999971, 0.600000024, 0.519999981)), ((sf93 * sf67) * 0.550000012)));
}
bool s1444 = sf64;
if (s1444)
{
(s1444 = (sf63.z > 0.0199999996));
}
if (s1444)
{
float sf94 = {0.0};
float2 sf95 = sf72;
if (sf69)
{
(sf94 = ((smoothstep(0.239999995, 0.360000014, sf6e) * (0.550000012 + (0.449999988 * cos((sf71 - 0.800000012))))) * 0.800000012));
(sf95 = vec2_ctor((sf72.x + (sf72.y * 0.349999994)), sf72.y));
}
else
{
if ((sf65.y < 0.800000012))
{
(sf94 = (0.800000012 * smoothstep(0.800000012, 0.660000026, sf65.y)));
(sf95 = vec2_ctor(((sf72.x + (0.00999999978 * f_onde((sf65.xy * 38.0)))) + ((sf72.y * 0.219999999) * sf68)), ((-sf72.y) * 1.25)));
}
else
{
if ((sf65.z > 0.0))
{
float s1539 = ((sf65.y - 1.32500005) / 0.0500000007);
(sf94 = (((exp((-(s1539 * s1539))) * smoothstep(0.135000005, 0.0299999993, sf66)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sf66)) * smoothstep(1.24000001, 1.14999998, sf65.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sf66)) * smoothstep(1.05999994, 0.99000001, sf65.y))));
(sf95 = vec2_ctor(((sf72.x * 1.0) + ((sf68 * (sf65.y - 1.33000004)) * 0.5)), (-sf65.y)));
}
}
}
(sf94 *= sf63.z);
float2 sf96 = (sf95 * float2(560.0, 105.0));
float sf97 = (1.0 - smoothstep(0.219999999, 0.649999976, (fwidth(sf96.x) * exp2(_uuScarto))));
float sf98 = max(f_peli(sf96, (sf94 * 0.850000024)), f_peli(((sf96 * 1.23000002) + 40.0), (sf94 * 0.600000024)));
float3 sf99 = (f_tinta(5.0).xyz * 0.550000012);
float s1445 = {0};
if ((sf65.y < 0.800000012))
{
(s1445 = 0.400000006);
}
else
{
(s1445 = 0.519999981);
}
(sf61 = lerp(sf61, sf99, (((sf98 * s1445) * sf97) * sf67)));
(sf61 = lerp(sf61, lerp(sf99, sf61, 0.550000012), ((sf94 * 0.159999996) * smoothstep(1.39999998, 3.0, sf62))));
(scc1 += ((sf98 * 9.99999975e-05) * sf97));
(scbc += ((0.100000001 * sf98) * sf97));
}
}
bool s1447 = sf64;
if (s1447)
{
(s1447 = (sf63.y > 0.5));
}
bool s1446 = s1447;
if (s1446)
{
(s1446 = (!sf69));
}
if (s1446)
{
float sf9a = {1.0};
float sf9b = smoothstep(-0.0299999993, 0.0299999993, sf65.z);
float2 sf9c = vec2_ctor(sf66, sf65.y);
if ((sf65.z > 0.0))
{
float sf9d = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sf66))) - sf65.y), (sf65.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sf66))) - (0.419999987 * max(0.0, (sf66 - 0.109999999)))))), -1.0);
(sf9a = lerp(max((1.22599995 - sf65.y), (sf65.y - 1.26199996)), sf9d, ((sf9b * 2.0) - 1.0)));
}
else
{
(sf9a = max((1.22599995 - sf65.y), (sf65.y - 1.26199996)));
}
bool s1448 = (sf65.y > 1.25999999);
if (s1448)
{
(s1448 = (_uvCav < -5.0));
}
if (s1448)
{
float2 s1449 = {0, 0};
if ((sf65.z > 0.0))
{
(s1449 = float2(0.0979999974, 1.32500005));
}
else
{
(s1449 = float2(0.100000001, 1.26199996));
}
(sf9a = min(sf9a, (f_segmento(sf9c, s1449, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(sf9b = smoothstep(-0.075000003, 0.075000003, sf65.z));
float sf9e = max(((sf65.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sf66))), ((lerp(0.791000009, 0.799000025, sf9b) + (lerp(0.620000005, 0.720000029, sf9b) * max(0.0, (sf66 - 0.0299999993)))) - sf65.y));
(sf9a = min(sf9a, sf9e));
if ((_uvCav > -5.0))
{
(sf61 *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, sf9a))));
(sf9a += 0.00700000022);
}
float sf9f = max((fwidth(sf9a) * exp2(_uuScarto)), 0.000250000012);
float sfa0 = smoothstep(sf9f, (-sf9f), sf9a);
float4 sfa1 = f_grezza(50.0);
float3 sfa2 = f_lin_float4(sfa1);
float3 sfa3 = f_lin_float4(f_grezza(51.0));
float3 sfa4 = lerp(sfa2, sfa3, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sf65.x + sf65.y) * 138.0)) * 0.5)) * step(0.5, sfa1.w)));
float sfa5 = (1.0 - smoothstep(0.300000012, 1.20000005, ((fwidth(sf72.x) * exp2(_uuScarto)) * 1000.0)));
float sfa6 = ((sin((sf72.x * 5200.0)) * 0.5) + 0.5);
(sfa4 *= (0.899999976 + ((0.100000001 * sfa6) * sfa5)));
float sfa7 = smoothstep(-0.00499999989, -0.00419999985, sf9a);
float sfa8 = (smoothstep(0.000600000028, 0.000199999995, abs((sf9a + 0.0046000001))) * step(0.300000012, frac(((sf72.x + sf72.y) * 330.0))));
(sfa4 = lerp(sfa4, (sfa2 * 0.860000014), sfa7));
(sfa4 *= (1.0 - ((0.300000012 * sfa8) * sfa5)));
(sf61 *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, sf9a)) * (1.0 - sfa0))));
(sf61 = lerp(sf61, sfa4, sfa0));
(scbc = lerp(scbc, 0.550000012, sfa0));
(scc1 = lerp(scc1, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, sf9a)) + (0.00039999999 * sfa7)) - ((0.000300000014 * sfa8) * sfa5)) + ((5.99999985e-05 * sfa6) * sfa5)), sfa0));
}
bool s144a = sf64;
if (s144a)
{
(s144a = (sf63.x > 0.0199999996));
}
if (s144a)
{
(scbc -= ((0.129999995 * sf63.x) * smoothstep(0.349999994, 0.75, f_onde(((sf65.xy * 34.0) + (sf65.z * 23.0))))));
float2 sfa9 = (sf72 * float2(170.0, 140.0));
float2 sfaa = floor(sfa9);
float2 sfab = ((frac(sfa9) - 0.5) - ((vec2_ctor(f_caso((sfaa + 6.0)), f_caso((sfaa + 9.0))) - 0.5) * 0.5));
float sfac = step(0.930000007, f_caso((sfaa + 13.0)));
float sfad = length((sfab * float2(1.14999998, 0.850000024)));
float sfae = (0.100000001 + (0.200000003 * f_caso((sfaa + 27.0))));
float sfaf = (((sfac * smoothstep(sfae, (sfae * 0.600000024), sfad)) * sf67) * (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(sfa9.x) * exp2(_uuScarto)))));
(scbc = lerp(scbc, 0.140000001, sfaf));
}
}
void f_elastico(inout float3 sfb1)
{
float sfb2 = _uvRest.y;
float sfb3 = atan_emu(_uvRest.x, _uvRest.z);
float sfb4 = max((fwidth(sfb2) * exp2(_uuScarto)), ((fwidth(sfb3) * exp2(_uuScarto)) * 0.150000006));
float sfb5 = (1.0 - smoothstep(0.000600000028, 0.00219999999, sfb4));
float sfb6 = smoothstep(0.952000022, 0.953499973, sfb2);
float sfb7 = ((sin(((sfb3 * 95.0) + (1.5 * sin((sfb3 * 23.0))))) * 0.5) + 0.5);
(sfb1 *= (1.0 - (((0.159999996 * sfb6) * sfb7) * sfb5)));
(scc1 += (((sfb6 * sfb7) * 0.000899999985) * sfb5));
float sfb8 = max(smoothstep(0.000699999975, 0.000300000014, abs((sfb2 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((sfb2 - 0.967999995))));
(sfb8 = (max(sfb8, smoothstep(0.000699999975, 0.000300000014, abs((sfb2 - 0.633000016)))) * step(0.349999994, frac((sfb3 * 62.0)))));
(sfb1 = lerp(sfb1, ((sfb1 * 1.70000005) + 0.0599999987), ((sfb8 * sfb5) * 0.600000024)));
(scc1 -= ((sfb8 * 0.000199999995) * sfb5));
(sfb1 *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((sfb2 - 0.951499999)))) * sfb5)));
if ((_uvRest.z > 0.0))
{
float sfb9 = _uvRest.x;
float sfba = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((sfb9 * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((sfb9 * 260.0)))))));
(sfba = min(sfba, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(sfba = min(sfba, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float sfbb = max((fwidth(sfba) * exp2(_uuScarto)), 0.000199999995);
float sfbc = smoothstep((0.00209999993 + sfbb), (0.00209999993 - sfbb), sfba);
(sfb1 *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, sfba)) * (1.0 - sfbc))));
(sfb1 = lerp(sfb1, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((sfb2 + sfb9) * 2600.0))) * sfb5))), sfbc));
(scc1 = lerp(scc1, (0.00109999999 * sqrt(max(0.0, (1.0 - ((sfba * sfba) / 4.80000017e-06))))), sfbc));
}
}
float f_dirndl(inout float3 sfbe, in float3 sfbf, in float3 sfc0, in float sfc1)
{
float3 sfc2 = _uvRest;
float sfc3 = abs(sfc2.x);
float sfc4 = (abs(atan_emu(sfc2.x, (sfc2.z + 0.00499999989))) / 1.57079995);
float sfc5 = step(0.0, sfc2.z);
float sfc6 = sfc2.y;
float sfc7 = {0.0};
if ((sfc2.z < 0.0))
{
(sfc4 = (2.0 - sfc4));
}
float sfc8 = max((fwidth(sfc6) * exp2(_uuScarto)), max((fwidth(sfc3) * exp2(_uuScarto)), 0.000199999995));
float sfc9 = (1.0 - smoothstep(0.00039999999, 0.00159999996, sfc8));
float s153a = (sfc4 / 0.340000004);
float sfca = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s153a * s153a))))));
float sfcb = (lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, sfc6)) + (0.200000003 * smoothstep(1.14999998, 1.10000002, sfc6)));
float s144b = {0};
if ((sfc6 > 1.01999998))
{
(s144b = max((sfc6 - sfca), (sfc3 - sfcb)));
}
else
{
(s144b = -1.0);
}
float sfcc = s144b;
float sfcd = smoothstep((-sfc8), sfc8, sfcc);
(sfbe = lerp(sfbe, sfc0, sfcd));
float sfce = smoothstep((0.00340000005 + sfc8), (0.00340000005 - sfc8), abs((sfcc + 0.00340000005)));
(sfbe = lerp(sfbe, (sfbf * 0.920000017), sfce));
(sfc7 += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((sfcc + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, sfcc)) * sfcd)));
(sfbe *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, sfcc)) * sfcd) * (1.0 - sfce))));
float sfcf = (smoothstep(0.00449999981, 0.0, abs((sfcc - 0.0120000001))) * sfcd);
(sfc7 += ((((sfcf * 0.00079999998) * (0.5 + (0.5 * sin((sfc2.x * 900.0))))) * sfc9) * step(sfc3, (sfcb - 0.0120000001))));
float sfd0 = (((1.0 - sfcd) * (1.0 - sfce)) * step(1.03600001, sfc6));
if ((sfd0 > 0.0))
{
float sfd1 = (sfc3 - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, sfc6))));
(sfc7 -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(sfd1))) * sfd0));
(sfbe *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(sfd1))) * sfd0) * (0.400000006 + (0.600000024 * sfc9)))));
bool s144c = (sfc5 > 0.5);
if (s144c)
{
(s144c = (sfc3 < 0.0500000007));
}
if (s144c)
{
float sfd2 = smoothstep((0.0205000006 + sfc8), (0.0205000006 - sfc8), sfc3);
(sfbe = lerp(sfbe, (sfbe * 0.620000005), (sfd2 * sfd0)));
float sfd3 = smoothstep((0.00240000011 + sfc8), (0.00240000011 - sfc8), abs((sfc3 - 0.0225000009)));
(sfbe = lerp(sfbe, (sfbf * 0.920000017), (sfd3 * sfd0)));
(sfc7 += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((sfc3 - 0.0225000009)))) * sfd0));
float sfd4 = ((sfc6 - 1.05200005) / 0.0344999991);
float sfd6 = frac(sfd4);
float sfd7 = (step(0.0, sfd4) * step(sfd4, 6.0));
if ((sfd7 > 0.5))
{
float sfd8 = abs((sfc2.x - lerp(-0.0270000007, 0.0270000007, sfd6)));
float sfd9 = abs((sfc2.x - lerp(0.0270000007, -0.0270000007, sfd6)));
float sfda = (min(sfd8, sfd9) * 0.819999993);
float sfdb = (smoothstep((0.00170000002 + sfc8), (0.00170000002 - sfc8), sfda) * step(sfc3, 0.0270000007));
float s144d = {0};
if ((sfd8 < sfd9))
{
(s144d = sfc2.x);
}
else
{
(s144d = (-sfc2.x));
}
float sfdc = (0.800000012 + ((0.280000001 * sin(((sfc2.y + s144d) * 3400.0))) * sfc9));
(sfbe *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, sfda)) * (1.0 - sfdb)) * step(sfc3, 0.0280000009))));
(sfbe = lerp(sfbe, (((sfbf * 1.25) * sfdc) + 0.0199999996), sfdb));
(sfc7 += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((sfda * sfda) / 2.90000003e-06))))) * sfdb));
}
float sfdd = length(vec2_ctor((sfc3 - 0.0274999999), ((sfd6 - step(0.5, sfd6)) * 0.0344999991)));
float sfde = (step(-0.300000012, sfd4) * step(sfd4, 6.30000019));
float sfdf = (smoothstep((0.00359999994 + sfc8), (0.00359999994 - sfc8), sfdd) * sfde);
(sfbe = lerp(sfbe, float3(0.620000005, 0.579999983, 0.5), sfdf));
(sfbe = lerp(sfbe, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + sfc8), (0.00150000001 - sfc8), sfdd) * sfde)));
(sfc7 += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((sfdd - 0.00260000001)))) * sfde));
(scbc = lerp(scbc, 0.349999994, sfdf));
}
}
float sfe0 = (sfc4 - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - sfc6) / 0.504999995), 0.0, 1.0)));
float sfe1 = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - sfc6) / 0.529999971), 0.0, 1.0), 0.720000029)));
float sfe2 = max(((sfe0 * 1.57079995) * sfe1), (0.527999997 - sfc6));
float sfe3 = max((fwidth(sfe2) * exp2(_uuScarto)), 0.000300000014);
bool s144e = (sfc5 > 0.5);
if (s144e)
{
(s144e = (sfc6 < 1.00999999));
}
if (s144e)
{
float3 sfe4 = sfbe;
float sfe5 = (1.0 - smoothstep((-sfe3), sfe3, sfe2));
(sfbe = lerp((sfbe * (1.0 - (0.300000012 * (1.0 - smoothstep(0.0, 0.00999999978, sfe2))))), sfbf, sfe5));
(sfc7 += (0.00120000006 * (1.0 - smoothstep(-0.00150000001, 0.00150000001, sfe2))));
float sfe6 = (1.0 - smoothstep(0.000500000024, 0.00179999997, sfe3));
(sfbe *= (1.0 - ((0.219999999 * (1.0 - smoothstep(0.0, 0.00120000006, abs((sfe2 + 0.0109999999))))) * sfe6)));
(sfbe = lerp(sfbe, min(float3(1.0, 1.0, 1.0), ((sfbe * 1.5) + 0.0399999991)), ((((1.0 - smoothstep(0.00039999999, 0.000899999985, abs((sfe2 + 0.0092000002)))) * step(0.400000006, frac(((sfc2.x + sfc6) * 210.0)))) * sfe6) * 0.699999988)));
float sfe7 = ((sfe5 * (1.0 - smoothstep(0.00100000005, (0.00499999989 + sfe3), abs((sfe2 + 0.00499999989))))) * (1.0 - smoothstep(0.00499999989, 0.0120000001, sfe3)));
(sfbe *= (1.0 + (0.140000001 * sfe7)));
(sfc7 += (0.000549999997 * sfe7));
bool s144f = (sfc6 > 0.540000021);
if (s144f)
{
(s144f = (sfc6 < 0.620000005));
}
if (s144f)
{
float sfe8 = abs((sfc6 - 0.578000009));
float sfe9 = (1.0 - smoothstep(0.00120000006, 0.00449999981, sfc8));
float sfea = (1.0 - smoothstep(0.00449999981, 0.0109999999, sfc8));
float sfeb = ((sfe5 * smoothstep(0.0130000003, 0.0240000002, (-sfe2))) * sfea);
float sfec = (sfeb * (1.0 - smoothstep((0.0130000003 - sfc8), (0.0130000003 + sfc8), sfe8)));
float sfed = (1.0 - smoothstep(0.000449999992, (0.00115000003 + sfc8), abs((sfe8 - 0.0109999999))));
float sfee = (abs((frac(((sfc2.x / 0.0280000009) + 0.5)) - 0.5)) * 0.0280000009);
float sfef = ((sfee * 0.639999986) + sfe8);
float sff0 = (1.0 - smoothstep(0.000479999988, (0.00135000004 + sfc8), abs((sfef - 0.00760000013))));
float sff1 = (1.0 - smoothstep(0.00100000005, (0.00200000009 + sfc8), sfef));
float sff2 = ((sfec * sfe9) * max(sfed, max(sff0, sff1)));
(sfbe *= (1.0 - (0.180000007 * sfec)));
(sfbe = lerp(sfbe, sfc0, (0.639999986 * sff2)));
float sff3 = (sfec * (1.0 - sfe9));
float sff4 = (sff3 * (1.0 - smoothstep((0.00499999989 - sfc8), (0.00499999989 + sfc8), sfe8)));
(sfbe = lerp(sfbe, sfe4, (0.340000004 * sff3)));
(sfbe = lerp(sfbe, sfc0, (0.400000006 * sff4)));
(sfc7 += ((0.000319999992 * sfec) + (0.000479999988 * sff2)));
}
float sff5 = (smoothstep(0.944999993, 1.0, sfc6) * sfe5);
(sfc7 += ((sff5 * 0.00159999996) * sin(((sfc2.x * 420.0) + (2.0 * sin((sfc2.x * 90.0)))))));
(sfbe *= (1.0 - (((0.119999997 * sff5) * (0.5 + (0.5 * sin(((sfc2.x * 420.0) + (2.0 * sin((sfc2.x * 90.0)))))))) * sfc9)));
}
float sff6 = (abs((sfc6 - 1.01800001)) - 0.0185000002);
float s1450 = {0};
if ((sfc3 < 0.200000003))
{
(s1450 = smoothstep(sfc8, (-sfc8), sff6));
}
else
{
(s1450 = 0.0);
}
float sff7 = s1450;
(sfbe *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, sff6)) * step(0.0, sff6)) * step(sfc3, 0.200000003))));
(sfbe = lerp(sfbe, (sfbf * 0.899999976), sff7));
(sfc7 += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, sff6)) * step(sfc3, 0.200000003)));
(sfbe = lerp(sfbe, min(float3(1.0, 1.0, 1.0), ((sfbf * 1.35000002) + 0.0299999993)), ((((sff7 * smoothstep(0.000899999985, 0.00039999999, abs((sff6 + 0.00350000011)))) * step(0.400000006, frac((atan_emu(sfc2.x, sfc2.z) * 32.0)))) * sfc9) * 0.699999988)));
return (sfc7 * sfc1);
}
float f_cappuccio(inout float3 sff9, in float sffa, in bool sffb, in float sffc)
{
float sffd = ((_uvUvp.x - 0.200000003) / 0.519999981);
float sffe = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float sfff = (sffd * 660.0);
float s1000 = (sffe * 275.0);
float s1001 = {0.0};
float s1002 = (abs((abs((sffd - 0.5)) - lerp(0.155000001, 0.100000001, sffe))) * 660.0);
float s1003 = step(0.419999987, frac((s1000 * 0.300000012)));
float s1004 = step(0.419999987, frac((sfff * 0.300000012)));
float s1005 = max((fwidth(sfff) * exp2(_uuScarto)), (fwidth(s1000) * exp2(_uuScarto)));
float s1006 = (sffc * (1.0 - smoothstep(0.5, 1.60000002, s1005)));
float s1007 = exp((((-s1002) * s1002) / 1.60000002));
float s153b = ((s1002 - 3.20000005) / 2.4000001);
float s1008 = exp((-(s153b * s153b)));
float s1009 = (smoothstep(0.75, 0.300000012, abs((s1002 - 4.19999981))) * s1003);
(s1001 += (((-0.00109999999 * s1007) + (0.000500000024 * s1008)) + ((0.000349999988 * s1009) * s1006)));
(sff9 *= (1.0 - ((0.379999995 * s1007) * sffc)));
(sff9 = lerp(sff9, ((sff9 * 1.5) + 0.0199999996), ((s1009 * s1006) * 0.75)));
float s100a = (s1000 - 21.0);
float s100b = exp((((-s100a) * s100a) / 1.5));
float s100c = (smoothstep(0.75, 0.300000012, abs((s100a - 3.0))) * s1004);
float s153c = ((s1000 - 9.0) / 5.0);
float s100d = exp((-(s153c * s153c)));
(s1001 += (((-0.000899999985 * s100b) + ((0.000899999985 * s100d) * (0.850000024 + (0.150000006 * sin(((sfff * 0.550000012) + (3.0 * f_onde(vec2_ctor((sfff * 0.0399999991), 3.0))))))))) + ((0.000349999988 * s100c) * s1006)));
(sff9 *= (1.0 - ((0.340000004 * s100b) * sffc)));
(sff9 = lerp(sff9, ((sff9 * 1.5) + 0.0199999996), ((s100c * s1006) * 0.75)));
float s100e = (f_onde(vec2_ctor((s1000 * 0.0850000009), ((s1002 * 0.0199999996) + 7.0))) - 0.5);
float s100f = (f_onde(vec2_ctor((sfff * 0.0949999988), (s1000 * 0.0199999996))) - 0.5);
(s1001 += (((0.00159999996 * s100e) * exp(((-s1002) / 11.0))) + ((0.00139999995 * s100f) * exp(((-abs(s100a)) / 9.0)))));
if ((sffa > 0.5))
{
float2 s1010 = (vec2_ctor(sfff, s1000) * 0.550000012);
(sff9 *= (1.0 - (((0.100000001 * s1006) * sin((s1010.x * 6.28299999))) * sin((s1010.y * 6.28299999)))));
float2 s1011 = (abs(vec2_ctor((sfff - 330.0), (s1000 - 236.0))) - float2(15.0, 8.0));
float s1012 = smoothstep(0.600000024, -0.600000024, max(s1011.x, s1011.y));
(sff9 = lerp(sff9, float3(0.0350000001, 0.0350000001, 0.0350000001), s1012));
(sff9 = lerp(sff9, float3(0.550000012, 0.550000012, 0.550000012), ((((s1012 * s1006) * step(0.5, f_onde(vec2_ctor((sfff * 0.899999976), (floor((s1000 * 0.280000001)) * 9.0))))) * step(abs((s1000 - 236.0)), 4.5)) * step(abs((sfff - 330.0)), 11.0))));
}
return (s1001 * sffc);
}
float3 f_testaModello_float4(in float3 s1018, inout float4 s1019)
{
float s101a = step(0.899999976, s1019.y);
float s101b = step(0.449999988, s1019.w);
float s101c = step(0.100000001, (s1019.w - (0.5 * s101b)));
float s1451 = {0};
if ((s101a > 0.5))
{
(s1451 = 1.24000001);
}
else
{
(s1451 = (1.0 + (0.25 * s1019.y)));
}
float s101d = s1451;
(s1019.y = s101a);
(s1019.w = s101b);
(s1018.z -= (0.0299999993 * s101c));
(s1018.y = (1.54999995 + (((s1018.y + (0.0500000007 * s101a)) - 1.54999995) / s101d)));
(s1018.xz /= s101d);
(s1018.y = (1.65999997 + ((s1018.y - 1.65999997) / (1.0 - (0.0350000001 * s1019.x)))));
(s1018.x /= (1.0 - (0.0450000018 * s1019.x)));
return s1018;
}
float f_attaccatura(in float s101f, in float s1020)
{
if ((s101f < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((s101f * 0.100000001)))) + ((s1020 * 0.0299999993) * smoothstep(10.0, 34.0, s101f))) - ((0.0240000002 * smoothstep(32.0, 50.0, s101f)) * (1.0 - (s1020 * 0.5))));
}
if ((s101f < 65.0))
{
return lerp((1.72809994 + (s1020 * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, s101f));
}
if ((s101f < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, s101f));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, s101f));
}
float f_roughnessToMip(const float s1025)
{
float s1026 = clamp(s1025, 0.0, 1.0);
return ((5.0 * s1026) * (2.0 - s1026));
}
float3 f_getIBLIrradiance(const float3 s1028)
{
float3 s1029 = f_transformNormalByInverseViewMatrix(s1028, _uviewMatrix);
float4 s102a = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s1029), 5.0);
return ((3.14159274 * s102a.xyz) * _uenvMapIntensity);
}
float3 f_getIBLRadiance(const float3 s102c, const float3 s102d, const float s102e)
{
float3 s102f = reflect((-s102c), s102d);
(s102f = normalize(lerp(s102f, s102d, f_pow4(s102e))));
(s102f = f_transformDirectionByInverseViewMatrix(s102f, _uviewMatrix));
float4 s1030 = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s102f), f_roughnessToMip(s102e));
return (s1030.xyz * _uenvMapIntensity);
}
float3 f_cieloVerso(in float3 s1051)
{
float s1052 = (dot(s1051.xz, _uuSoleA) / max(length(s1051.xz), 9.99999975e-05));
float3 s1053 = gl_texture2DLod(_uuCieloT, vec2_ctor(((sqrt(max(0.0, (0.5 - (0.5 * s1052)))) * 0.96875) + 0.015625), ((sqrt(max(s1051.y, 0.0)) * 0.96875) + 0.015625)), 0.0).xyz;
float s1054 = smoothstep(0.0399999991, 0.550000012, s1051.y);
return (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(dot(s1053, float3(0.212599993, 0.715200007, 0.0722000003))), s1053, (1.0 + (0.620000005 * s1054)))) * (1.0 + (0.239999995 * s1054)));
}
float f_nubeSopra(in float2 s105b)
{
float2 s105c = ((s105b + _uuNubiDove.xy) * _uuNubiDove.w);
float s105d = gl_texture2DLod(_uuNubi, s105c, 1.5).x;
float s1452 = {0};
if ((_uuFine > 1.5))
{
(s1452 = gl_texture2DLod(_uuNubi, ((mul(transpose(float2x2(0.370000005, 0.930000007, -0.930000007, 0.370000005)), s105c) * 0.430000007) + 0.370000005), 1.0).y);
}
else
{
(s1452 = s105d);
}
return ((s105d * 0.680000007) + (s1452 * 0.319999993));
}
float3 f_aria_(in float3 s105f)
{
float s1060 = length(_uvFoschiaDir);
bool s1454 = (_uuPiani.x > 0.00999999978);
if (s1454)
{
(s1454 = (s1060 > _uuPiani.y));
}
bool s1453 = s1454;
if (s1453)
{
(s1453 = (s1060 < 240.0));
}
if (s1453)
{
(s105f = lerp(s105f, (((_uuCubo[2] * 0.620000005) + (_uuRimbalzo * 0.379999995)) * 0.318300009), (((_uuPiani.x * _uuPiani.w) * (1.0 - exp(((_uuPiani.y - s1060) * _uuPiani.z)))) * (1.0 - smoothstep(90.0, 240.0, s1060)))));
}
if (((s1060 * ((_uuRay.z + _uuAria.x) + (_uuAria.y * 3.0))) < 0.00400000019))
{
return s105f;
}
float3 s1061 = (_uvFoschiaDir / max(s1060, 0.00100000005));
float s1062 = (_uvFoschiaDir.y / _uuAria.z);
float s1063 = exp(((-max((_ucameraPosition.y - _uuAria.w), (-_uuAria.z))) / _uuAria.z));
float s1455 = {0};
if ((abs(s1062) < 0.00100000005))
{
(s1455 = s1063);
}
else
{
(s1455 = ((s1063 * (1.0 - exp((-clamp(s1062, -30.0, 30.0))))) / s1062));
}
float s1064 = s1455;
float s1065 = (_uuAria.x + (_uuAria.y * min(s1064, 3.0)));
float3 s1066 = exp(((-s1060) * (_uuRay + s1065)));
float3 s1067 = f_cieloVerso(vec3_ctor(s1061.x, max(s1061.y, 0.0350000001), s1061.z));
(s1067 = lerp(s1067, (dot(s1067, float3(0.212599993, 0.715200007, 0.0722000003)) * float3(0.985000014, 1.0, 1.02499998)), min(0.850000024, (s1065 * 700.0))));
return ((s105f * s1066) + (s1067 * (1.0 - s1066)));
}
float f_ombraGrande(in float3 s1069)
{
float s106a = {1.0};
float2 s106b = ((s1069.xz - _uuMontiDove.x) / _uuMontiDove.y);
bool s1456 = (_uuMontiDove.z > 0.0);
if (s1456)
{
(s1456 = (max(abs((s106b.x - 0.5)), abs((s106b.y - 0.5))) < 0.497999996));
}
if (s1456)
{
float s106c = (gl_texture2DLod(_uuMonti, s106b, 0.0).x - s1069.y);
(s106a -= (_uuMontiDove.z * smoothstep(_uuMontiDove.w, (_uuMontiDove.w * 4.19999981), s106c)));
}
if ((_uuNubiQ.z > 0.0))
{
float2 s106d = (s1069.xz + ((_uuSoleV.xz / max(_uuSoleV.y, 0.119999997)) * (_uuNubiDove.z - s1069.y)));
(s106a *= (1.0 - (_uuNubiQ.z * smoothstep(_uuNubiQ.x, _uuNubiQ.y, f_nubeSopra(s106d)))));
}
return s106a;
}
float3 f_luceCielo(in float3 s106f, in float s1070)
{
float3 s1071 = (s106f * s106f);
float3 s1457 = {0, 0, 0};
if ((s106f.x > 0.0))
{
(s1457 = _uuCubo[0]);
}
else
{
(s1457 = _uuCubo[1]);
}
float3 s1458 = {0, 0, 0};
if ((s106f.y > 0.0))
{
(s1458 = _uuCubo[2]);
}
else
{
(s1458 = _uuCubo[3]);
}
float3 s1459 = {0, 0, 0};
if ((s106f.z > 0.0))
{
(s1459 = _uuCubo[4]);
}
else
{
(s1459 = _uuCubo[5]);
}
float3 s1072 = (((s1071.x * s1457) + (s1071.y * s1458)) + (s1071.z * s1459));
return (s1072 + ((_uuRimbalzo * (0.5 - (0.5 * s106f.y))) * (0.300000012 + (0.699999988 * s1070))));
}
float3 f_luceCase(in float3 s1074, in float3 s1075)
{
float3 s1076 = {0.0, 0.0, 0.0};
{ for(int s1077 = {0}; (s1077 < 4); (s1077++))
{
float3 s1078 = (_uuCase[int_ctor(clamp(float_ctor_int(s1077), 0.0, 3.0))].xyz - s1074);
float s1079 = dot(s1078, s1078);
float s107a = max(_uuCase[int_ctor(clamp(float_ctor_int(s1077), 0.0, 3.0))].w, 0.00999999978);
float s107b = (s1079 / (s107a * s107a));
(s1076 += (((float3(1.0, 0.600000024, 0.25999999) * (0.349999994 + (0.649999976 * max(0.0, (dot(s1075, s1078) / sqrt((s1079 + 1.0))))))) * step(0.0199999996, _uuCase[int_ctor(clamp(float_ctor_int(s1077), 0.0, 3.0))].w)) / (1.0 + (s107b * (1.0 + (s107b * (0.400000006 + s107b)))))));
}
}
return s1076;
}
float3 f_luceLumi(in float3 s107d, in float3 s107e)
{
float3 s107f = {0.0, 0.0, 0.0};
{ for(int s1080 = {0}; (s1080 < 8); (s1080++))
{
float4 s1081 = _uuLumi[int_ctor(clamp(float_ctor_int(s1080), 0.0, 7.0))];
if ((s1081.w <= 0.0))
{
break;
}
float3 s1082 = (s1081.xyz - s107d);
float s1083 = dot(s1082, s1082);
float s1084 = (s1083 / (s1081.w * s1081.w));
if ((s1084 > 30.0))
{
continue;
}
float4 s1085 = _uuLumiC[int_ctor(clamp(float_ctor_int(s1080), 0.0, 7.0))];
(s1082 /= sqrt((s1083 + 0.00400000019)));
float s1086 = (1.0 - (s1084 / 30.0));
(s107f += (s1085.xyz * (((((0.100000001 + (0.899999976 * max(0.0, dot(s107e, s1082)))) * lerp(1.0, smoothstep(-0.0500000007, 0.449999988, s1082.y), s1085.w)) * s1086) * s1086) / (1.0 + (s1084 * (1.0 + (s1084 * 0.349999994)))))));
}
}
return s107f;
}
void f_insieme_(inout float3 s1089, inout float s108a, inout float s108b, inout float3 s108c)
{
float3 s108d = (_ucameraPosition + _uvFoschiaDir);
(s104b = f_ombraGrande(s108d));
if (((_uuMateria.x + _uuMateria.y) <= 0.0))
{
return;
}
float3 s108e = normalize(mul(s108c, transpose(mat3_ctor(_uviewMatrix))));
float s108f = (1.0 - smoothstep(60.0, 140.0, _uvFogDepth));
if ((_uuMateria.x > 0.0))
{
float s1090 = _uuMateria.x;
float s1091 = max(s1089.x, max(s1089.y, s1089.z));
float s1092 = min(s1089.x, min(s1089.y, s1089.z));
float s1093 = ((s1091 - s1092) / max(s1091, 0.00100000005));
float s1094 = dot(s1089, float3(0.212599993, 0.715200007, 0.0722000003));
float3 s1095 = lerp(s1089, vec3_ctor(s1094), (0.0299999993 + ((0.109999999 * smoothstep(0.620000005, 1.0, s1093)) * smoothstep(0.0500000007, 0.400000006, s1091))));
(s1095 = ((min(s1095, float3(1.0, 1.0, 1.0)) * 0.860000014) + 0.0140000004));
bool s145a = (s108f > 0.0);
if (s145a)
{
(s145a = (_uuFine > 0.5));
}
if (s145a)
{
float2 s145b = {0, 0};
if ((abs(s108e.y) > 0.699999988))
{
(s145b = s108d.xz);
}
else
{
float s145c = {0};
if ((abs(s108e.x) > abs(s108e.z)))
{
(s145c = s108d.z);
}
else
{
(s145c = s108d.x);
}
(s145b = vec2_ctor(s145c, s108d.y));
}
float2 s1096 = s145b;
float4 s1097 = f_texture2D(_uuPolvere, (s1096 * 0.370000005));
float4 s1098 = f_texture2D(_uuPolvere, ((s1096 * float2(1.89999998, 0.159999996)) + 0.310000002));
float s1099 = (1.0 - smoothstep(0.300000012, 0.600000024, abs(s108e.y)));
(s1095 *= (1.0 + (s108f * ((((s1097.x - 0.5) * 0.100000001) + ((s1097.z - 0.5) * 0.0700000003)) - ((s1099 * smoothstep(0.560000002, 0.800000012, s1098.y)) * 0.0199999996)))));
(s108a = clamp((s108a + (((s108f * (s1097.w - 0.5)) * 0.159999996) * step(0.119999997, s108a))), 0.0399999991, 1.0));
}
(s1089 = lerp(s1089, s1095, s1090));
bool s145d = (s108b < 0.5);
if (s145d)
{
(s145d = (s108a > 0.119999997));
}
if (s145d)
{
(s108a = lerp(s108a, max(s108a, 0.340000004), s1090));
}
}
float s109a = {0.0};
float s109b = {0.0};
float s109c = {0.0};
float2 s109d = {0.0, 0.0};
bool s145f = (_uuOrmeDove.w > 0.0);
if (s145f)
{
(s145f = (s108e.y > 0.600000024));
}
bool s145e = s145f;
if (s145e)
{
(s145e = (max(abs((s108d.x - _uuOrmeDove.x)), abs((s108d.z - _uuOrmeDove.y))) < ((_uuOrmeDove.z * 0.5) - 0.5)));
}
if (s145e)
{
float2 s109e = (s108d.xz / _uuOrmeDove.z);
float4 s109f = gl_texture2DLod(_uuOrme, s109e, 0.0);
bool s1460 = ((s109f.x + s109f.z) > 0.00999999978);
if (s1460)
{
(s1460 = (abs((frac(((s109f.y - (s108d.y / 16.0)) + 0.5)) - 0.5)) < 0.00899999961));
}
if (s1460)
{
float s10a0 = (0.0179999992 / _uuOrmeDove.z);
(s109b = s109f.x);
(s109c = s109f.z);
(s109d = (vec2_ctor(gl_texture2DLod(_uuOrme, (s109e + vec2_ctor(s10a0, 0.0)), 0.0).x, gl_texture2DLod(_uuOrme, (s109e + vec2_ctor(0.0, s10a0)), 0.0).x) - s109f.x));
}
}
if ((s109b > 0.0))
{
(s1089 *= (1.0 - (0.239999995 * s109b)));
(s108a *= (1.0 - (0.300000012 * s109b)));
(s108c = normalize(lerp(s108c, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s108e + (vec3_ctor(s109d.x, 0.0, s109d.y) * 1.60000002))), 0.0)).xyz, 0.800000012)));
}
float s10a1 = (_uuFresca.x * abs(_uuMateria.z));
float3 s10a2 = s108d;
bool s1461 = (s10a1 > 0.00400000019);
if (s1461)
{
(s1461 = (s108e.y > -0.349999994));
}
if (s1461)
{
float4 s10a3 = f_texture2D(_uuPolvere, ((s10a2.xz * 0.829999983) + (s10a2.y * float2(0.639999986, -0.610000014))));
float4 s10a4 = f_texture2D(_uuPolvere, ((s10a2.xz * 4.69999981) + (s10a2.y * float2(3.70000005, -3.5))));
float s10a5 = ((((s108e.y + ((0.300000012 * max(0.0, dot(s108e.xz, float2(-0.800000012, 0.600000024)))) * (1.0 - max(0.0, s108e.y)))) + ((s10a3.y - 0.5) * 0.340000004)) + ((s10a4.x - 0.5) * 0.300000012)) + ((s10a4.z - 0.5) * 0.159999996));
float s10a6 = lerp(1.24000001, 0.439999998, sqrt(s10a1));
float s10a7 = {0.0700000003};
if ((_uuSpoglie[0].w > 0.0))
{
float s10a8 = {0.0};
{ for(int s10a9 = {0}; (s10a9 < 6); (s10a9++))
{
if ((_uuSpoglie[int_ctor(clamp(float_ctor_int(s10a9), 0.0, 5.0))].w > 0.0))
{
(s10a8 = max(s10a8, (((1.0 - smoothstep(0.600000024, 1.0, (((length((s108d.xz - _uuSpoglie[int_ctor(clamp(float_ctor_int(s10a9), 0.0, 5.0))].xz)) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s10a9), 0.0, 5.0))].w) + ((s10a3.z - 0.5) * 0.5)) + ((s10a4.y - 0.5) * 0.25)))) * smoothstep(0.100000001, 0.219999999, (s108d.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s10a9), 0.0, 5.0))].y))) * (1.0 - smoothstep(2.0, 2.79999995, ((s108d.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s10a9), 0.0, 5.0))].y) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s10a9), 0.0, 5.0))].w))))));
}
}
}
(s10a6 += (s10a8 * 0.850000024));
}
float s10aa = smoothstep((s10a6 - s10a7), (s10a6 + s10a7), s10a5);
bool s1462 = (s10aa > 0.0);
if (s1462)
{
(s1462 = (_uuSuoloDove.w != 0.0));
}
if (s1462)
{
float2 s10ab = ((s108d.xz - _uuSuoloDove.xy) / abs(_uuSuoloDove.w));
if ((max(abs(s10ab.x), abs(s10ab.y)) < 0.49000001))
{
float4 s10ac = gl_texture2DLod(_uuSuolo, vec2_ctor(((s10ab.x * 0.5) + 0.75), (s10ab.y + 0.5)), 0.0);
(s10aa *= (1.0 - (s10ac.w * smoothstep(0.349999994, 0.899999976, ((s10ac.x + _uuSuoloDove.z) - s108d.y)))));
}
}
if ((s109b > 0.0))
{
(s10aa *= (1.0 - (smoothstep(0.180000007, 0.620000005, (s109b + ((s10a4.y - 0.5) * 0.349999994))) * (0.980000019 - ((0.159999996 * s10a1) * s10a4.w)))));
}
if ((_uuMateria.z < 0.0))
{
(s1087 = s10aa);
return;
}
(s1089 = lerp(s1089, (float3(0.800000012, 0.829999983, 0.879999995) * (0.930000007 + (0.140000001 * s10a4.y))), (s10aa * 0.970000029)));
(s1087 = (-s10aa));
(s109a = s10aa);
(s108a = lerp(s108a, 0.930000007, s10aa));
(s108b *= (1.0 - s10aa));
(s108c = normalize(lerp(s108c, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s108e + vec3_ctor(((s10a4.x - 0.5) + (s109d.x * 2.20000005)), 0.899999976, ((s10a4.z - 0.5) + (s109d.y * 2.20000005))))), 0.0)).xyz, (s10aa * 0.550000012))));
}
bool s1463 = (s109c > 0.00999999978);
if (s1463)
{
(s1463 = (_uuMateria.z >= 0.0));
}
if (s1463)
{
float4 s10ad = f_texture2D(_uuPolvere, (s108d.xz * 5.30000019));
float s10ae = (smoothstep(0.300000012, 0.600000024, (s109c + ((s10ad.y - 0.5) * 0.699999988))) * 0.899999976);
(s1089 = lerp((s1089 * (1.0 - (0.200000003 * s109c))), float3(0.779999971, 0.810000002, 0.860000014), s10ae));
(s108a = lerp(s108a, 0.899999976, s10ae));
}
bool s1464 = (_uuMateria.y > 0.0);
if (s1464)
{
(s1464 = (_uuSuoloDove.w > 0.0));
}
if (s1464)
{
float2 s10af = ((s108d.xz - _uuSuoloDove.xy) / _uuSuoloDove.w);
float s10b0 = (1.0 - smoothstep(0.419999987, 0.49000001, max(abs(s10af.x), abs(s10af.y))));
if ((s10b0 > 0.0))
{
float4 s10b1 = gl_texture2DLod(_uuSuolo, vec2_ctor(((s10af.x * 0.5) + 0.25), (s10af.y + 0.5)), 0.0);
float s10b2 = ((s108d.y - _uuSuoloDove.z) - s10b1.x);
bool s1465 = (s10b2 < 2.20000005);
if (s1465)
{
(s1465 = (s10b2 > -3.0));
}
if (s1465)
{
float3 s10b3 = normalize(vec3_ctor(s10b1.y, 1.0, s10b1.z));
float s10b4 = smoothstep(0.699999988, 0.899999976, abs(s108e.y));
float2 s1466 = {0, 0};
if ((s10b4 > 0.5))
{
(s1466 = (s108d.xz * 0.600000024));
}
else
{
(s1466 = vec2_ctor((s108d.x + s108d.z), ((s108d.y * 1.70000005) + (s108d.x * 0.400000006))));
}
float2 s10b5 = s1466;
float4 s10b6 = f_texture2D(_uuPolvere, (s10b5 * 0.430000007));
float4 s10b7 = f_texture2D(_uuPolvere, (s10b5 * 2.70000005));
float s10b8 = max(0.0, dot(s108e.xz, float2(-0.800000012, 0.600000024)));
float s10b9 = ((((0.0350000001 + ((0.150000006 * s10b6.x) * s10b6.x)) + ((0.200000003 * s10b8) * s10b6.z)) * (1.0 + (0.600000024 * (s10b7.y - 0.5)))) * (1.0 - (0.720000029 * s10b4)));
float s10ba = ((((1.0 - s109b) * s10b0) * _uuMateria.y) * (1.0 - smoothstep((s10b9 * lerp(0.300000012, 0.720000029, s10b4)), (s10b9 * lerp(1.25, 1.12, s10b4)), (s10b2 + ((s10b7.x - 0.5) * lerp(0.100000001, 0.0599999987, s10b4))))));
float s10bb = (((((s10b0 * _uuMateria.y) * (1.0 - s10b4)) * smoothstep(0.660000026, 0.800000012, (s10b7.z + (0.119999997 * s10b8)))) * (1.0 - smoothstep(s10b9, (s10b9 + 0.200000003), s10b2))) * 0.600000024);
float s10bc = (((s10b0 * _uuMateria.y) * (1.0 - smoothstep(s10b9, ((s10b9 + 0.300000012) + (0.300000012 * s10b6.y)), s10b2))) * 0.219999999);
(s104a = (1.0 - (((s10b0 * 0.419999987) * exp(((-max(s10b2, 0.0)) / 0.319999993))) * (1.0 - (0.5 * max(0.0, s108e.y))))));
float s10bd = ((smoothstep(0.400000006, 0.550000012, min(s1089.x, min(s1089.y, s1089.z))) * smoothstep(0.660000026, 0.839999974, (s1089.x / max(s1089.z, 0.00999999978)))) * (1.0 - smoothstep(0.985000014, 1.0, (s1089.x / max(s1089.z, 0.00999999978)))));
(s10ba = (max(s10ba, s10bb) * (1.0 - s10bd)));
(s10bc *= (1.0 - s10bd));
(s1089 *= (1.0 - s10bc));
(s1089 = lerp(s1089, lerp(float3(0.800000012, 0.810000002, 0.829999983), float3(0.800000012, 0.829999983, 0.879999995), s10b4), s10ba));
(s108a = lerp(s108a, 0.920000017, s10ba));
(s108b *= (1.0 - s10ba));
float s10be = ((smoothstep(0.5, 0.660000026, min(s1089.x, min(s1089.y, s1089.z))) * smoothstep(0.119999997, 0.300000012, ((s1089.x / max(s1089.z, 0.00999999978)) - 0.620000005))) * smoothstep(-0.100000001, 0.400000006, s108e.y));
float s10bf = max((s10ba * (0.349999994 + (0.5 * (1.0 - smoothstep(0.0, 0.100000001, s10b2))))), ((s10b0 * _uuMateria.y) * max((s10be * (1.0 - smoothstep(0.0299999993, 0.550000012, s10b2))), ((s10bd * 0.949999988) * (1.0 - smoothstep(0.0, 0.419999987, s10b2))))));
(s108c = normalize(lerp(s108c, mul(transpose(_uviewMatrix), vec4_ctor(s10b3, 0.0)).xyz, s10bf)));
(s1089 = lerp(s1089, float3(0.762000024, 0.787999988, 0.833999991), max(0.0, (s10bf - s10ba))));
(s104a = lerp(s104a, lerp(0.800000012, 1.0, s10b4), max(s10bf, (s109a * step(0.300000012, s108e.y)))));
}
}
}
}
float3 f_getAmbientLightIrradiance(const float3 s10c4)
{
float3 s10c5 = s10c4;
return s10c5;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 s10d2, inout _sIncidentLight_0 s10d3)
{
(s10d3._ucolor = s10d2._ucolor);
(s10d3._udirection = s10d2._udirection);
(s10d3._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 s10d7, const float3 s10d8)
{
float s10d9 = dot(s10d8, s10d7._udirection);
float s10da = ((0.5 * s10d9) + 0.5);
float3 s10db = lerp(s10d7._ugroundColor, s10d7._uskyColor, s10da);
return s10db;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 s10dd, const float3 s10de, const float s10df)
{
float s10e0 = f_pow2(s10df);
float s10e1 = ((2.0 * s10e0) / (1.0 + s10e0));
float s10e2 = dot(s10de, s10dd._udirection);
float s10e3 = (0.5 * length(vec2_ctor(ddx(s10e2), ddy(s10e2))));
float s10e4 = (f_pow2(s10e1) * (1.0 - f_pow2(s10e2)));
float s10e5 = sqrt((f_pow2((s10e2 + s10e3)) + s10e4));
float s10e6 = sqrt((f_pow2((s10e2 - s10e3)) + s10e4));
float s10e7 = clamp(((s10e2 / max((s10e5 + s10e6), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(s10dd._ugroundColor, s10dd._uskyColor, s10e7) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 s10e9, const float3 s10ea, const float s10eb)
{
float3 s10ec = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 s10ed = normalize(lerp(s10e9, s10ea, f_pow4(s10eb)));
(s10ec += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], s10ed, s10eb));
return s10ec;
}
float f_V_GGX_SmithCorrelated(const float s10fd, const float s10fe, const float s10ff)
{
float s1100 = f_pow2(s10fd);
float s1101 = (s10fe * sqrt((s1100 + ((1.0 - s1100) * f_pow2(s10ff)))));
float s1102 = (s10ff * sqrt((s1100 + ((1.0 - s1100) * f_pow2(s10fe)))));
return (0.5 / max((s1101 + s1102), 9.99999997e-07));
}
float f_D_GGX(const float s1104, const float s1105)
{
float s1106 = f_pow2(s1104);
float s1107 = ((f_pow2(s1105) * (s1106 - 1.0)) + 1.0);
return ((0.318309873 * s1106) / f_pow2(s1107));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 s1109, const float3 s110a, const float3 s110b, const _sPhysicalMaterial_0 s110c)
{
float3 s110d = s110c._uspecularColorBlended;
float s110e = s110c._uspecularF90;
float s110f = max(s110c._uroughness, 0.0450000018);
float s1110 = f_pow2(s110f);
float3 s1111 = normalize((s1109 + s110a));
float s1112 = clamp(dot(s110b, s1109), 0.0, 1.0);
float s1113 = clamp(dot(s110b, s110a), 0.0, 1.0);
float s1114 = clamp(dot(s110b, s1111), 0.0, 1.0);
float s1115 = clamp(dot(s110a, s1111), 0.0, 1.0);
float3 s1116 = f_F_Schlick(s110d, s110e, s1115);
float s1117 = f_V_GGX_SmithCorrelated(s1110, s1112, s1113);
float s1118 = f_D_GGX(s1110, s1114);
return (s1116 * (s1117 * s1118));
}
void f_computeMultiscattering(const float2 s1150, const float3 s1151, const float s1152, inout float3 s1153, inout float3 s1154)
{
float3 s1155 = s1151;
float3 s1156 = ((s1155 * s1150.x) + (s1152 * s1150.y));
float s1157 = (s1150.x + s1150.y);
float s1158 = (1.0 - s1157);
float3 s1159 = (s1155 + ((1.0 - s1155) * 0.0476190001));
float3 s115a = ((s1156 * s1159) / (1.0 - (s1158 * s1159)));
(s1153 += s1156);
(s1154 += (s115a * s1158));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 s115c, const float3 s115d, const float3 s115e, const float3 s115f, const float3 s1160, const _sPhysicalMaterial_0 s1161, inout _sReflectedLight_0 s1162)
{
float s1163 = clamp(dot(s115e, s115c._udirection), 0.0, 1.0);
float3 s1164 = (s1163 * s115c._ucolor);
float3 s1165 = f_BRDF_GGX__sPhysicalMaterial_0(s115c._udirection, s115f, s115e, s1161);
(s1162._udirectSpecular += ((s1164 * s1165) * s1161._umultiScatteringCompensation));
float3 s1166 = normalize((s115c._udirection + s115f));
float s1167 = clamp(dot(s115f, s1166), 0.0, 1.0);
float3 s1168 = f_F_Schlick(s1161._uspecularColor, s1161._uspecularF90, s1167);
float3 s1169 = f_BRDF_Lambert(s1161._udiffuseContribution);
(s1162._udirectDiffuse += ((s1164 * s1169) * (1.0 - s1168)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s116b, const float3 s116c, const float3 s116d, const float3 s116e, const float3 s116f, const _sPhysicalMaterial_0 s1170, inout _sReflectedLight_0 s1171)
{
float3 s1172 = {0.0, 0.0, 0.0};
float3 s1173 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s1170._udfg, s1170._uspecularColor, s1170._uspecularF90, s1172, s1173);
float3 s1174 = ((s116b * f_BRDF_Lambert(s1170._udiffuseContribution)) * ((1.0 - s1172) - s1173));
(s1171._uindirectDiffuse += s1174);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s1176, const float3 s1177, const float3 s1178, const float3 s1179, const float3 s117a, const float3 s117b, const _sPhysicalMaterial_0 s117c, inout _sReflectedLight_0 s117d)
{
float3 s117e = {0.0, 0.0, 0.0};
float3 s117f = {0.0, 0.0, 0.0};
float3 s1180 = {0.0, 0.0, 0.0};
float3 s1181 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s117c._udfg, s117c._uspecularColor, s117c._uspecularF90, s117e, s117f);
f_computeMultiscattering(s117c._udfg, s117c._udiffuseColor, s117c._uspecularF90, s1180, s1181);
float3 s1182 = lerp(s117e, s1180, s117c._umetalness);
float3 s1183 = lerp(s117f, s1181, s117c._umetalness);
float3 s1184 = (s1176 * (s1182 + s1183));
(s117d._uindirectSpecular += s1184);
}
float f_getShadow_float4(const uint s119d, in float2 s119e, in float s119f, in float s11a0, in float s11a1, in float4 s11a2)
{
float s11a3 = {1.0};
(s11a2.xyz /= s11a2.w);
(s11a2.z += s11a0);
bool s1469 = (s11a2.x >= 0.0);
if (s1469)
{
(s1469 = (s11a2.x <= 1.0));
}
bool s1468 = s1469;
if (s1468)
{
(s1468 = (s11a2.y >= 0.0));
}
bool s1467 = s1468;
if (s1467)
{
(s1467 = (s11a2.y <= 1.0));
}
bool s11a4 = s1467;
bool s146a = s11a4;
if (s146a)
{
(s146a = (s11a2.z <= 1.0));
}
bool s11a5 = s146a;
if (s11a5)
{
float2 s11a6 = s119e;
float2 s11a7 = (s11a2.xy * s11a6);
float2 s11a8 = floor((s11a7 + 0.5));
float2 s11a9 = ((s11a7 + 0.5) - s11a8);
(s11a8 = ((s11a8 - 0.5) / s11a6));
float2 s11aa = (3.0 - (2.0 * s11a9));
float2 s11ab = (1.0 + (2.0 * s11a9));
float2 s11ac = (((((2.0 - s11a9) / s11aa) - 1.0) / s11a6) * s11a1);
float2 s11ad = ((((s11a9 / s11ab) + 1.0) / s11a6) * s11a1);
(s11a3 = ((((((s11aa.x * s11aa.y) * gl_texture2D_comparisonLod(s119d, vec3_ctor((s11a8 + s11ac), s11a2.z), 0.0)) + ((s11ab.x * s11aa.y) * gl_texture2D_comparisonLod(s119d, vec3_ctor((s11a8 + vec2_ctor(s11ad.x, s11ac.y)), s11a2.z), 0.0))) + ((s11aa.x * s11ab.y) * gl_texture2D_comparisonLod(s119d, vec3_ctor((s11a8 + vec2_ctor(s11ac.x, s11ad.y)), s11a2.z), 0.0))) + ((s11ab.x * s11ab.y) * gl_texture2D_comparisonLod(s119d, vec3_ctor((s11a8 + s11ad), s11a2.z), 0.0))) / 16.0));
}
return lerp(1.0, s11a3, s119f);
}
float3x3 f_getTangentFrame(in float3 s11af, in float3 s11b0, in float2 s11b1)
{
float3 s11b2 = ddx(s11af);
float3 s11b3 = ddy(s11af);
float2 s11b4 = ddx(s11b1);
float2 s11b5 = ddy(s11b1);
float3 s11b6 = s11b0;
float3 s11b7 = cross(s11b3, s11b6);
float3 s11b8 = cross(s11b6, s11b2);
float3 s11b9 = ((s11b7 * s11b4.x) + (s11b8 * s11b5.x));
float3 s11ba = ((s11b7 * s11b4.y) + (s11b8 * s11b5.y));
float s11bb = max(dot(s11b9, s11b9), dot(s11ba, s11ba));
float s146b = {0};
if ((s11bb == 0.0))
{
(s146b = 0.0);
}
else
{
(s146b = rsqrt(s11bb));
}
float s11bc = s146b;
return mat3_ctor((s11b9 * s11bc), (s11ba * s11bc), s11b6);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s11bf = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s11c0 = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s11c1 = _uemissive;
{
float s11c2 = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s146c = {0};
if ((_uvDis >= 0.0))
{
(s146c = (s11c2 > _uvDis));
}
else
{
(s146c = (s11c2 < (-_uvDis)));
}
if (s146c)
{
discard;
}
if ((s11c2 > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s11c3 = int_ctor((_uvChi.z + 0.5));
int s11c4 = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s11c3, s11c4);
bool s11c5 = (s11c4 == 18);
if (s11c5)
{
(s11c4 = 5);
}
float3 s11c6 = {0.5, 0.5, 0.5};
(scbd = 0.0);
(scbc = 0.75);
(scbe = 1.0);
(scbf = 0.0);
(scc1 = 0.0);
(scc0 = float3(0.5, 0.5, 1.0));
float s11c7 = length(_uvViewPosition);
float s11c8 = (1.0 - smoothstep(5.0, 11.0, s11c7));
float2 s11c9 = (_uvUvp * 1280.0);
if ((s11c3 < 12))
{
(scc0 = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s11c3))).xyz);
}
float s146d = {0};
if ((s11c3 == 11))
{
(s146d = 1.0);
}
else
{
(s146d = scc0.z);
}
(scbe = s146d);
if ((s11c3 < 8))
{
float s11ca = max(smoothstep(0.340000004, 0.159999996, scbe), smoothstep(0.720000029, 0.920000017, length(((scc0.xy * 2.0) - 1.0))));
(scbe = lerp(scbe, 0.720000029, s11ca));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), s11ca));
bool s146e = (_uvChi.x > 44.5);
if (s146e)
{
(s146e = (_uvChi.x < 49.5));
}
if (s146e)
{
(scbe = 0.920000017);
(scc0 = float3(0.5, 0.5, 1.0));
}
else
{
if ((s11c3 == 1))
{
(scbe = max(scbe, 0.75));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s146f = (s11c4 != 2);
if (s146f)
{
(s146f = (_uvCav > -5.0));
}
if (s146f)
{
(scbe = lerp(scbe, 1.0, 0.5));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s11c4 == 15))
{
(scbe = lerp(scbe, 1.0, 0.850000024));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s1471 = (s11c3 == 3);
if (s1471)
{
(s1471 = (f_grezza(54.0).w > 0.5));
}
bool s1470 = s1471;
if (s1470)
{
(s1470 = (_uvRest.y > 0.600000024));
}
bool s11cb = s1470;
if (s11cb)
{
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = 1.0);
}
(scbb = 0.0);
bool s1472 = (_uvChi.x > 44.5);
if (s1472)
{
(s1472 = (_uvChi.x < 46.5));
}
bool s11cc = s1472;
bool s1473 = (_uvCav > -5.0);
if (s1473)
{
(s1473 = (!s11cc));
}
bool s11cd = s1473;
bool s1479 = ((!gl_FrontFacing) && s11cd);
if (s1479)
{
(s1479 = (_uvCav < 1.04999995));
}
bool s1478 = s1479;
if (s1478)
{
(s1478 = (s11c3 < 3));
}
bool s1477 = s1478;
if (s1477)
{
(s1477 = (abs(_uvRest.x) > 0.129999995));
}
bool s1476 = s1477;
if (s1476)
{
(s1476 = (abs(_uvRest.x) < 0.519999981));
}
bool s1475 = s1476;
if (s1475)
{
(s1475 = (_uvRest.y < 1.45000005));
}
bool s1474 = s1475;
if (s1474)
{
(s1474 = (_uvRest.y > 0.970000029));
}
if (s1474)
{
discard;
}
if ((s11c3 == 13))
{
float s11ce = floor((_uvUvp.x * 8.0));
float s11cf = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s11d0 = (_uvUvp.y * 2000.0);
float s11d1 = abs((s11cf - 0.5));
float4 s11d2 = f_tinta(0.0);
float4 s11d3 = f_tinta(1.0);
float4 s11d4 = f_tinta(2.0);
float3 s11d5 = f_davantiPista_int(_uvRest.y, (int_ctor(((f_grezza(59.0).w * 255.0) + 0.5)) - 1), s11d2.xyz, s11d3.xyz, f_tinta(3.0).xyz);
float s11d6 = max((fwidth(s11d0) * exp2(_uuScarto)), 0.00100000005);
(scbb = 1.0);
if ((_uvChi.x == 25.0))
{
float4 s11d7 = f_grezza(29.0);
int s11d8 = (int_ctor(((s11d7.w * 255.0) + 0.5)) - 1);
float s11d9 = {0};
if ((s11d8 < 7))
{
(s11d2.xyz = f_taglioCalzone_int(s11d2.xyz, f_lin_float4(s11d7), s11d8, 0.000600000028, s11d9));
}
}
if ((s11ce < 0.5))
{
float s11da = smoothstep(0.135000005, 0.125, s11d1);
float s11db = (smoothstep(0.170000002, 0.155000001, s11d1) * (1.0 - s11da));
float s11dc = ((smoothstep(0.0299999993, 0.0199999996, abs((s11d1 - 0.330000013))) * step(0.379999995, frac((s11d0 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s11d6)));
float s11dd = frac(((s11d0 / 2.5999999) + (step(0.5, s11cf) * 0.5)));
float s11de = (smoothstep(0.119999997, 0.239999995, s11dd) * smoothstep(0.879999995, 0.75999999, s11dd));
float s11df = (1.0 - smoothstep(0.699999988, 1.60000002, s11d6));
(s11c6 = (s11d5 * 0.959999979));
(s11c6 = lerp(s11c6, (s11d4.xyz * 0.550000012), s11db));
(s11c6 = lerp(s11c6, lerp((s11d4.xyz * 0.620000005), (s11d4.xyz * lerp(0.280000001, 1.14999998, s11de)), s11df), s11da));
(s11c6 *= (1.0 + (0.5 * s11dc)));
(scbe = (1.0 - (0.550000012 * s11db)));
(scc1 = (((((s11da * s11de) * s11df) * 0.000600000028) - (s11dc * 0.000199999995)) * s11c8));
(scbc = lerp(0.819999993, 0.419999987, s11da));
(scbb = (1.0 - s11da));
}
else
{
if ((s11ce < 1.5))
{
(s11c6 = lerp(s11d4.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(scbc = 0.360000014);
(scbd = 0.550000012);
(scbb = 0.0);
}
else
{
if ((s11ce >= 3.0))
{
(s11c6 = f_tessutoCucito(_uvUvp, s11d2.xyz, s11d3.xyz, s11d4.xyz, scc1, scbc));
(scc1 *= s11c8);
}
else
{
if ((s11d0 >= 200.0))
{
float s147a = {0};
if ((_uvChi.x > 24.5))
{
(s147a = 1.0);
}
else
{
(s147a = 0.0);
}
(s11c6 = f_rifinituraTuta(s11cf, s11d0, s11d2.xyz, s11d3.xyz, s11d4.xyz, s11d5, s147a, scc1, scbc, scbd, scbb));
(scc1 *= s11c8);
}
else
{
(s11c6 = (s11d5 * 0.800000012));
float s11e0 = ((smoothstep(0.0179999992, 0.00999999978, abs((s11d1 - 0.400000006))) * step(0.379999995, frac((s11d0 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s11d6)));
(s11c6 *= (1.0 + (0.699999988 * s11e0)));
(scc1 = (((-s11e0) * 0.000199999995) * s11c8));
(scbc = 0.800000012);
}
}
}
}
}
else
{
if ((s11c4 == 8))
{
float4 s11e1 = f_grezza(55.0);
float4 s11e2 = f_grezza(56.0);
float3 s11e3 = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s11e1.x * 4.0) + 0.5)))).xyz;
bool s147b = (_uvUvp.x > 0.200000003);
if (s147b)
{
(s147b = (_uvUvp.y > 0.870000005));
}
bool s11e5 = s147b;
bool s147d = (!s11e5);
if (s147d)
{
(s147d = (_uvUvp.y > 0.61500001));
}
bool s147c = s147d;
if (s147c)
{
(s147c = (_uvRest.y > 1.54999995));
}
bool s11e6 = s147c;
float4 s11e7 = f_tinta(0.0);
if (s11e5)
{
(s11c6 = f_irideGente(s11e3, f_lin_float4(f_grezza(57.0)), _uvUvp, s11c7, _uvCav));
(scbc = 0.159999996);
(scc0.xy = float2(0.5, 0.5));
}
else
{
if (s11e6)
{
float s11e8 = (smoothstep(0.419999987, 0.600000024, (s11e3.y / max(0.00999999978, s11e3.x))) * smoothstep(0.0350000001, 0.119999997, s11e3.x));
(s11c6 = lerp((s11e3 * float3(1.35000002, 0.850000024, 0.819999993)), (float3(0.75999999, 0.689999998, 0.579999983) * lerp(0.5, 1.0, smoothstep(0.0500000007, 0.319999993, s11e3.x))), s11e8));
(scbc = lerp(0.850000024, 0.25999999, s11e8));
(scbe = lerp(0.300000012, 1.0, s11e8));
(scc2 = s11e8);
}
else
{
(s11e3 = lerp(float3(0.5, 0.223000005, 0.134000003), s11e3, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s11e9 = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s153d = ((s11e9.x - 0.0480000004) / 0.0240000002);
float s153e = ((s11e9.y - 1.64600003) / 0.0219999999);
float s153f = (s11e9.x / 0.0179999992);
float s1540 = ((s11e9.y - 1.648) / 0.0170000009);
float s11ea = ((exp(((-(s153d * s153d)) - (s153e * s153e))) + ((0.899999976 * exp(((-(s153f * s153f)) - (s1540 * s1540)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s11e9.x)) * step(abs((s11e9.y - 1.66499996)), 0.0399999991)));
(s11c6 = ((s11e3 * s11e7.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s11c6 = lerp(s11c6, (s11c6 * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s11ea, 0.0, 1.0) * s11e2.y) * 0.550000012)));
{
float s11eb = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s11ec = (smoothstep(1.70000005, 1.73500001, s11e9.y) * s11eb);
float s11ed = (smoothstep(1.625, 1.60000002, s11e9.y) * s11eb);
float s1541 = ((s11e9.x - 0.0340000018) / 0.0160000008);
float s1542 = ((s11e9.y - 1.67200005) / 0.00800000038);
float s11ee = (exp(((-(s1541 * s1541)) - (s1542 * s1542))) * s11eb);
float s11ef = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s11c6 *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s11ec) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s11ed)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s11ee)) * (1.0 + (s11ef * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s11f0 = f_tinta(5.0).xyz;
float3 s11f1 = f_tinta(10.0).xyz;
float s11f2 = {0.0};
float s11f3 = {0.0};
float s11f4 = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s11f5 = f_grezza(58.0);
float3 s11f6 = f_testaModello_float4(_uvRest, s11f5);
float s11f7 = abs(degrees(atan_emu(s11f6.x, (s11f6.z - 0.00800000038))));
float s11f8 = f_attaccatura(s11f7, s11e2.z);
float s11f9 = ((f_onde(vec2_ctor((s11f7 * 1.89999998), (s11f6.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s11f7 * 5.0), (s11f6.y * 160.0))) * 0.00600000005));
float s11fa = (((s11f6.y - s11f8) + s11f9) - 0.00800000038);
float s11fb = ((smoothstep(-0.00400000019, 0.00999999978, s11fa) * s11e2.x) * (1.0 - (s11f5.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s11f6.y - (s11f9 * 2.0))))), smoothstep(68.0, 58.0, s11f7)))));
float s11fc = f_caso(floor((_uvUvp * 1500.0)));
(s11fb *= lerp(lerp(0.349999994, 1.0, s11fc), 1.0, smoothstep(0.449999988, 0.899999976, s11e2.x)));
(s11c6 = lerp(s11c6, (lerp(s11f0, s11c6, (0.300000012 * s11f5.w)) * lerp((0.579999983 + (0.360000014 * s11f4)), 0.800000012, s11f5.w)), clamp(s11fb, 0.0, 0.970000029)));
(s11f2 = s11fb);
(scbe *= (1.0 - (0.200000003 * s11fb)));
}
float3 s11fd = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s11fe = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, ((fwidth(_uvUvp.x) * exp2(_uuScarto)) * 2600.0))));
float s11ff = clamp(((max((s11fd.y * s11e1.y), (s11fd.z * s11e1.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s11fe))), 0.0, 0.920000017);
(s11c6 = lerp(s11c6, lerp((s11f1 * (0.699999988 + (0.400000006 * s11fe))), (s11c6 * 0.5), 0.180000007), s11ff));
bool s147e = (f_grezza(58.0).x > 0.100000001);
if (s147e)
{
(s147e = (_uvRest.z > 0.0500000007));
}
if (s147e)
{
float4 s1200 = f_grezza(58.0);
float3 s1201 = f_testaModello_float4(_uvRest, s1200);
float s1202 = s1201.y;
float s1203 = abs(s1201.x);
float s1204 = ((1.69550002 + (0.00879999995 * sin((clamp(((s1203 - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s1203)));
float s1205 = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s1203))));
float s1206 = (((smoothstep(s1205, (s1205 * 0.25), abs((s1202 - s1204))) * smoothstep(0.0115, 0.0199999996, s1203)) * smoothstep(0.0595000014, 0.0500000007, s1203)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s1203 * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s11c6 = lerp(s11c6, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s1206 * 0.720000029)));
}
{
float s1207 = ((f_grezza(58.0).x * (1.0 - step(0.899999976, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s1207 > 0.5))
{
float2 s1208 = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s1209 = ((_uvUvp.y * 1024.0) > 413.0);
float s147f = {0};
if (s1209)
{
(s147f = 18.5);
}
else
{
(s147f = 16.5);
}
float s120a = (s147f * sqrt(max(0.0, (1.0 - pow((s1208.x / 50.0), 2.20000005)))));
float s120b = (smoothstep(1.20000005, -1.20000005, (s1208.y - s120a)) * step(s1208.x, 50.0));
float s120c = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s120d = (s120b * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s120c * 91.0), 2.0))));
float3 s1480 = {0, 0, 0};
if ((s120c < 0.400000006))
{
(s1480 = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s1481 = {0, 0, 0};
if ((s120c < 0.699999988))
{
(s1481 = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s1481 = float3(0.980000019, 0.660000026, 0.600000024));
}
(s1480 = s1481);
}
float3 s120e = s1480;
(s11c6 *= lerp(float3(1.0, 1.0, 1.0), s120e, s120d));
(s11f3 = s120b);
}
}
(scbc = lerp(0.5, 0.720000029, s11ff));
(scbc = lerp(scbc, 0.300000012, s11f3));
(scbc = lerp(scbc, 0.860000014, clamp(s11f2, 0.0, 1.0)));
float s1543 = (s11e9.x / 0.0299999993);
(scbc -= ((0.100000001 * exp((-(s1543 * s1543)))) * step(1.62, s11e9.y)));
float2 s120f = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(scc0.xy += ((s120f * s11e1.w) * 1.5));
(scc1 = (((s11f4 * 0.000119999997) + ((s11ff * s11f4) * 0.000600000028)) * s11c8));
(s11c6 = lerp(s11c6, (s11c6 * float3(0.899999976, 0.819999993, 0.800000012)), (s11e1.w * 0.300000012)));
{
float2 s1210 = (_uvUvp * 1450.0);
float s1211 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(s1210.x) * exp2(_uuScarto)), (fwidth(s1210.y) * exp2(_uuScarto)))));
if ((s1211 > 0.00999999978))
{
float2 s1212 = floor(s1210);
float2 s1213 = ((frac(s1210) - 0.5) - ((vec2_ctor(f_caso(s1212), f_caso((s1212 + 5.0))) - 0.5) * 0.600000024));
float s1544 = ((s11e9.x - 0.0199999996) / 0.0299999993);
float s1545 = ((s11e9.y - 1.65499997) / 0.0350000001);
float s1214 = ((smoothstep(0.340000004, 0.0500000007, length(s1213)) * (0.349999994 + (0.649999976 * f_caso((s1212 + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s1544 * s1544)) - (s1545 * s1545)))));
float s1215 = f_onde((_uvUvp * 210.0));
(scc1 -= (((s1214 * 5.99999985e-05) * s1211) * (1.0 - s11ff)));
(s11c6 *= (1.0 - ((s1214 * 0.129999995) * s1211)));
(scbc += ((0.0799999982 * s1214) * s1211));
(s11c6 *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s1215 - 0.5) * 1.20000005) * s1211)));
}
}
if ((s11c7 < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s11e1.w, s11c7, scc1, scbc, scbe);
}
}
}
}
else
{
bool s1482 = (s11c4 == 7);
if ((!s1482))
{
(s1482 = (s11c4 == 9));
}
if (s1482)
{
float3 s1216 = f_tinta(0.0).xyz;
if ((s11c4 == 9))
{
(s11c6 = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
(s11c6 = ((lerp(s11c6, float3(0.5, 0.223000005, 0.134000003), smoothstep(0.0520000011, 0.0120000001, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))))) * s1216) * float3(1.85000002, 2.9000001, 3.5999999)));
(scbc = 0.550000012);
}
else
{
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = 1.0);
(s11c6 = ((float3(0.5, 0.223000005, 0.134000003) * s1216) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s11c6, s11c7);
}
}
else
{
if ((s11c3 == 12))
{
float4 s1217 = f_tinta(0.0);
float4 s1218 = f_tinta(1.0);
float4 s1219 = f_tinta(2.0);
float s121a = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s121b = ((_uvUvp.y * 2.0) - 1.0);
float s121c = max((fwidth(s121a) * exp2(_uuScarto)), 0.00999999978);
float s121d = max((fwidth(s121b) * exp2(_uuScarto)), 0.00100000005);
float s121e = (1.0 - smoothstep(0.600000024, 2.20000005, s121c));
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = 1.0);
float s121f = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s1220 = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s1221 = (smoothstep((0.0199999996 + s121d), (0.0199999996 - s121d), s121b) * smoothstep(9.0, 11.0, s121a));
float s1222 = (smoothstep((-9.0 - s121c), (-9.0 + s121c), s121a) * smoothstep((9.0 + s121c), (9.0 - s121c), s121a));
(s11c6 = (s1217.xyz * (0.860000014 + (0.219999999 * s121f))));
(scbc = 0.720000029);
(scc1 = (((s1220 - 0.5) * 0.000199999995) * s121e));
float s1223 = (step(0.5, frac((s121a * 0.550000012))) * (1.0 - s1221));
(s11c6 *= (1.0 - ((0.0700000003 * s1223) * s121e)));
float s1224 = smoothstep(0.0500000007, 0.349999994, s121b);
float s1225 = ((s1224 * smoothstep(76.0, 80.0, s121a)) * smoothstep(102.0, 98.0, s121a));
float s1226 = (abs((frac(((s121a - 104.0) / 11.5)) - 0.5)) * 11.5);
float s1227 = ((s1224 * smoothstep(104.0, 106.0, s121a)) * smoothstep(1.60000002, 0.200000003, s1226));
(scc1 -= ((s1227 * 0.0013) * s121e));
(s11c6 *= (1.0 - ((0.400000006 * s1227) * s121e)));
(scbe *= (1.0 - ((0.300000012 * s1227) * s121e)));
float s1228 = min(min(abs((s121a - 78.0)), abs((s121a - 100.0))), abs((s121a - 40.0)));
float s1229 = (s1224 * smoothstep(1.5, 0.200000003, s1228));
(scc1 += (((s1225 * 0.00120000006) * s121e) - ((s1229 * 0.00100000005) * s121e)));
(s11c6 = lerp(s11c6, (s1218.xyz * (0.899999976 + (0.200000003 * s121f))), (s1225 * 0.850000024)));
(s11c6 *= (1.0 - ((0.349999994 * s1229) * s121e)));
(s11c6 = lerp(s11c6, (s1218.xyz * ((0.620000005 + (0.300000012 * s121f)) + (0.180000007 * s1220))), s1221));
(scbc = lerp(scbc, 0.550000012, s1221));
(scc1 += ((s1221 * (((s1220 - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s121a * 0.550000012) + (3.0 * s121f)))) * smoothstep(12.0, 40.0, s121a)))) * s121e));
float s122a = (smoothstep(0.100000001, 0.0199999996, abs((s121b - 0.0199999996))) * smoothstep(12.0, 16.0, s121a));
(scc1 -= ((s122a * 0.000899999985) * s121e));
(s11c6 *= (1.0 - ((0.400000006 * s122a) * s121e)));
float s122b = ((smoothstep(0.0500000007, 0.0, abs((abs((s121b - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s121a / 3.4000001)))) * smoothstep(12.0, 16.0, s121a));
(s11c6 = lerp(s11c6, ((s11c6 * 1.60000002) + 0.0500000007), ((s122b * 0.5) * s121e)));
(s11c6 = lerp(s11c6, (s1219.xyz * (0.850000024 + (0.200000003 * s1220))), s1222));
(scc1 += ((s1222 * 0.00139999995) * s121e));
if ((s121a < -9.0))
{
float s122c = sin((s121a * 1.70000005));
(scc1 += ((s122c * 0.000500000024) * s121e));
(s11c6 *= (0.860000014 + ((0.100000001 * s122c) * s121e)));
}
float3 s122d = (_uvRest * 1000.0);
float s122e = ((f_onde(vec2_ctor(((s122d.x * 0.109999999) + (s122d.z * 0.0500000007)), ((s122d.y * 0.109999999) - (s122d.z * 0.0799999982)))) * 0.600000024) + (f_onde(vec2_ctor(((s122d.x * 0.370000005) + (s122d.z * 0.209999993)), ((s122d.y * 0.349999994) - (s122d.z * 0.239999995)))) * 0.400000006));
float s122f = (smoothstep(0.600000024, 0.74000001, s122e) * s1224);
(s11c6 = lerp(s11c6, float3(0.800000012, 0.850000024, 0.910000026), ((s122f * smoothstep(60.0, 110.0, s121a)) * 0.419999987)));
(scbc = lerp(scbc, 0.860000014, (s122f * 0.600000024)));
}
else
{
if ((s11c4 == 10))
{
float4 s1230 = f_tinta(0.0);
(s11c6 = s1230.xyz);
(scbc = s1230.w);
float s1231 = (_uvChi.x - 30.0);
float s1232 = _uvRest.y;
float s1233 = ((_uvUvp.y - 0.5) * 40.0);
float s1234 = ((fwidth((_uvUvp.x * 1000.0)) * exp2(_uuScarto)) + (fwidth((_uvRest.y * 1000.0)) * exp2(_uuScarto)));
float s1235 = (1.0 - smoothstep(0.5, 1.60000002, s1234));
bool s1236 = (f_tinta((-s1231)).w > 0.5);
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = clamp((0.620000005 + (s1232 * 3.20000005)), 0.5, 1.0));
float s1237 = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s1238 = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s1239 = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s1232 * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s1232 * 83.0))) * 0.349999994));
float2 s123a = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s123b = ((s123a.x * 0.246999994) + (s123a.y * 0.968999982));
float s123c = ((s123a.x * 0.968999982) - (s123a.y * 0.246999994));
float s123d = (max((fwidth(s123b) * exp2(_uuScarto)), (fwidth(s1232) * exp2(_uuScarto))) * 1000.0);
float s123e = (1.0 - smoothstep(0.5, 1.60000002, s123d));
if ((s1231 > 3.5))
{
(scbd = 0.899999976);
(scbc = (0.300000012 + (0.180000007 * s1237)));
}
else
{
if ((s1231 > 2.5))
{
(scbc = 0.819999993);
(s11c6 *= (0.800000012 + (0.400000006 * s1237)));
(s11c6 += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s1239)) * step(s1232, 0.0599999987)));
(scc1 = ((s1238 * 0.000300000014) * s1235));
}
else
{
bool s1483 = s1236;
if (s1483)
{
(s1483 = (s1231 < 1.5));
}
if (s1483)
{
float s123f = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s1546 = ((s123f - 0.0920000002) / 0.0299999993);
float s1240 = ((exp((-(s1546 * s1546))) * smoothstep(0.0549999997, 0.0850000009, s1232)) * smoothstep(0.135000005, 0.100000001, s1232));
float s1241 = sin(((s123f * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(scc1 = ((((s1238 - 0.5) * 0.000500000024) + ((s1240 * s1241) * 0.00100000005)) * s1235));
(s11c6 *= ((0.800000012 + (0.25999999 * s1237)) + (0.159999996 * s1238)));
(s11c6 *= (1.0 - ((0.219999999 * s1240) * smoothstep(0.200000003, -0.899999976, s1241))));
float s1242 = ((smoothstep(0.5, 0.779999971, s1239) * max(smoothstep(0.135000005, 0.165000007, s123f), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s1232));
(s11c6 = lerp(s11c6, ((s11c6 * 1.45000005) + 0.0350000001), (s1242 * 0.699999988)));
(scbc += ((0.100000001 * s1238) + (0.119999997 * s1242)));
if ((s1231 > 0.5))
{
(scbc = 0.850000024);
(scc1 += ((0.00079999998 * s1235) * s1238));
}
else
{
float s1243 = ((((s123b - 0.145999998) + ((s123c * s123c) * 9.0)) + ((s1232 - 0.0700000003) * 0.349999994)) * 1000.0);
float s1244 = (((s123b - 0.061999999) + ((s1232 - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s1243) < abs(s1233)))
{
(s1233 = s1243);
}
bool s1484 = (abs(s123c) > 0.0240000002);
if (s1484)
{
(s1484 = (abs(s1244) < abs(s1233)));
}
if (s1484)
{
(s1233 = s1244);
}
(scc1 += (((smoothstep(-0.600000024, 0.400000006, s1243) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s1244) * step(0.0240000002, abs(s123c))) * 0.000600000028)) * s123e));
(s1235 = max(s1235, s123e));
float s1245 = abs((abs(s1233) - 2.20000005));
float s1485 = {0};
if ((abs((s1233 - s1243)) < 0.00999999978))
{
(s1485 = (s123c * 1000.0));
}
else
{
float s1486 = {0};
if ((abs((s1233 - s1244)) < 0.00999999978))
{
(s1486 = (s1232 * 1200.0));
}
else
{
(s1486 = (_uvUvp.x * 1000.0));
}
(s1485 = s1486);
}
float s1246 = (smoothstep(0.75, 0.25, s1245) * step(0.340000004, frac((s1485 / 3.79999995))));
(scc1 -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s1233))) * s1235));
(scc1 += ((0.000500000024 * s1246) * s1235));
(s11c6 *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s1233))) * s1235)));
(s11c6 = lerp(s11c6, ((s11c6 * 1.89999998) + 0.0599999987), ((s1246 * 0.75) * s1235)));
}
}
else
{
if ((s1231 > 1.5))
{
float s1487 = {0};
if (s1236)
{
(s1487 = 0.800000012);
}
else
{
(s1487 = 0.360000014);
}
(scbc = s1487);
if (s1236)
{
(s11c6 *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(scbc = (s1230.w + (0.100000001 * s1237)));
(s11c6 *= (0.930000007 + (0.100000001 * s1237)));
if ((s1231 < 0.5))
{
(scc1 += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s123c - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s1232)) * s123e));
}
int s1247 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s1489 = (s1247 >= 0);
if (s1489)
{
(s1489 = (s123c > 0.0));
}
bool s1488 = s1489;
if (s1488)
{
(s1488 = (s1232 < 0.109999999));
}
if (s1488)
{
float s148a = {0};
if ((_uvRest.x > 0.0))
{
(s148a = -0.0120000001);
}
else
{
(s148a = 0.0120000001);
}
float2 s1248 = f_scritta_int(s1247, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s123b), s1232), vec2_ctor(s148a, 0.0469999984), 0.0900000036);
float s1249 = smoothstep(0.25, 0.75, max(s1248.x, s1248.y));
float3 s148b = {0, 0, 0};
if ((dot(s1230.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s148b = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s148b = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s11c6 = lerp(s11c6, s148b, s1249));
}
float s124a = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s1232));
(s11c6 = lerp(s11c6, ((s11c6 * 0.699999988) + 0.159999996), ((s124a * 0.5) * s1235)));
(scbc += ((0.25 * s124a) * s1235));
}
}
}
}
float s124b = max(s123d, ((fwidth(s123c) * exp2(_uuScarto)) * 1000.0));
bool s148c = (!s1236);
if (s148c)
{
(s148c = (s11c8 > 0.00100000005));
}
if (s148c)
{
float s124c = (s11c8 * (1.0 - smoothstep(0.540000021, 1.64999998, s124b)));
float s124d = (s11c8 * (1.0 - smoothstep(1.70000005, 5.19999981, s124b)));
float s124e = ((s1238 - 0.5) * s124c);
float s124f = (s1237 - 0.5);
bool s1250 = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s1231 < 1.5))
{
float s1251 = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s11c8);
float s1252 = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s1232 - 0.0260000005))));
float s1253 = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s1232 - 0.119999997) - (0.0419999994 * s123b)))));
float s1254 = (max(s1252, s1253) * s124d);
float s1255 = max(s1251, (0.560000002 * s1254));
(scbe *= (1.0 - (0.560000002 * s1255)));
float s1256 = max(smoothstep(0.103, 0.158000007, s123b), (1.0 - smoothstep(-0.108000003, -0.075000003, s123b)));
float s1257 = max(s1256, smoothstep(0.0250000004, 0.0460000001, abs(s123c)));
float s1258 = ((s1257 * (1.0 - smoothstep(0.0359999985, 0.0900000036, s1232))) * smoothstep(0.319999993, 0.680000007, s1239));
float s1259 = abs((frac(((((270.0 * s1232) + (15.0 * s123b)) + (7.0 * abs(s123c))) + (0.189999998 * s124f))) - 0.5));
float s125a = (((1.0 - smoothstep(0.0149999997, 0.140000001, s1259)) * s1258) * s124c);
float3 s125b = (s11c6 * ((0.949999988 + (0.0719999969 * s124f)) + (0.0520000011 * s124e)));
(s125b = lerp(s125b, vec3_ctor(dot(s11c6, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s11c6 = (lerp(s11c6, s125b, s11c8) * (1.0 - (0.379999995 * s1255))));
(s11c6 = lerp(s11c6, ((s11c6 * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s125a * 0.709999979)));
float s148d = {0};
if ((s1231 < 0.5))
{
(s148d = 0.540000021);
}
else
{
(s148d = 0.610000014);
}
float s125c = ((s148d + (0.0900000036 * s124f)) + (0.0949999988 * s124e));
float s125d = max(0.0, ((scbc - s1230.w) - (0.100000001 * s1237)));
(scbc = lerp(scbc, (((s125c + (0.104999997 * s1258)) + (0.100000001 * s1255)) + s125d), s11c8));
(scc1 += (((0.00013 * s124e) - (0.000220000002 * s125a)) - (0.000349999988 * s1254)));
}
else
{
if ((s1231 > 3.5))
{
float s125e = abs((frac((((590.0 * s1232) + (34.0 * s123b)) - (0.0799999982 * s124f))) - 0.5));
float s125f = ((0.25 - s125e) * s124c);
float s148e = {0};
if (s1250)
{
(s148e = 0.419999987);
}
else
{
(s148e = 0.219999999);
}
float3 s1260 = lerp(s11c6, float3(0.460000008, 0.50999999, 0.560000002), s148e);
(s11c6 = (lerp(s11c6, s1260, s11c8) * ((1.0 + (0.219999999 * s125f)) + (0.0549999997 * s124e))));
(scbd = lerp(scbd, 0.75999999, s11c8));
(scbc = lerp(scbc, ((0.414999992 + (0.140000001 * s125f)) + (0.0799999982 * s124e)), s11c8));
(scc1 += (s125f * 0.000150000007));
}
else
{
if ((s1231 > 2.5))
{
float s1261 = (1.0 - smoothstep(0.0189999994, 0.0240000002, s1232));
float s1262 = smoothstep(0.0260000005, 0.0520000011, abs((s123b - 0.0109999999)));
float s1263 = abs((frac(((56.0 * s123b) + (8.0 * abs(s123c)))) - 0.5));
float s1264 = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s1263)) * s1261) * s1262) * s124d);
float s1265 = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s1232)) * s1262) * s11c8);
(s11c6 *= ((1.0 - (0.379999995 * s1264)) + (0.100000001 * s124e)));
(s11c6 += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s1265));
(scbe *= (1.0 - (0.340000004 * s1264)));
float s148f = {0};
if (s1250)
{
(s148f = 0.74000001);
}
else
{
(s148f = 0.860000014);
}
(scbc = lerp(scbc, ((s148f + (0.0500000007 * s124e)) - (0.119999997 * s1264)), s11c8));
(scc1 += ((0.000230000005 * s124e) - (0.000850000011 * s1264)));
}
else
{
float s1266 = ((0.25 - abs((frac(((242.0 * s1232) + (15.0 * s123c))) - 0.5))) * s124c);
(s11c6 *= ((1.0 + (0.180000007 * s1266)) + (0.0649999976 * s124e)));
(scbc = lerp(scbc, ((0.50999999 + (0.0649999976 * s124f)) + (0.115000002 * s1266)), s11c8));
(scc1 += (0.000300000014 * s1266));
}
}
}
}
float s1267 = ((f_onde(vec2_ctor(((s123b * 62.0) + (s1232 * 21.0)), ((s123c * 74.0) + (s1232 * 83.0)))) * 0.620000005) + (f_onde(vec2_ctor(((s123b * 171.0) - (s1232 * 60.0)), ((s123c * 160.0) + (s1232 * 214.0)))) * 0.379999995));
float s1268 = ((smoothstep(0.0489999987, 0.00600000005, (s1232 + (0.0340000018 * (s1267 - 0.5)))) * smoothstep(0.560000002, 0.689999998, s1267)) * step(0.00150000001, s1232));
(s11c6 = lerp(s11c6, float3(0.779999971, 0.829999983, 0.899999976), (s1268 * 0.779999971)));
(scbc = lerp(scbc, 0.860000014, s1268));
(scbd *= (1.0 - s1268));
(scc1 += ((s1268 * 0.000600000028) * s123e));
if (s1236)
{
(s11c6 *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s1232))));
}
}
else
{
if ((s11c4 == 20))
{
float s1269 = (_uvUvp.x * 32.0);
float s126a = floor(s1269);
float s126b = clamp(((frac(s1269) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s126c = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s126d = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s126e = (_uvChi.x - (s126d * 5.0));
float3 s126f = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s126d * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s126f = max(s126f, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s1490 = (s126e > 0.5);
if (s1490)
{
(s1490 = (s126e < 1.5));
}
if (s1490)
{
(s11c6 = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s126b * 22.0)))))));
(scbc = 0.800000012);
}
else
{
float s1270 = step(1.5, s126d);
float s1271 = floor((s126a / 8.0));
float s1491 = {0};
if ((s1271 < 0.5))
{
(s1491 = 5.0);
}
else
{
float s1492 = {0};
if ((s1271 < 1.5))
{
(s1492 = 12.0);
}
else
{
float s1493 = {0};
if ((s1271 < 2.5))
{
(s1493 = 34.0);
}
else
{
(s1493 = 64.0);
}
(s1492 = s1493);
}
(s1491 = s1492);
}
float s1272 = s1491;
float s1273 = step(1.5, s1271);
float s1274 = ((s126b * s1272) + (((s126b * (1.0 - s126b)) * s1272) * ((0.135000005 * sin((((s126c * (7.0 + (s1270 * 2.0))) + s126a) + (2.5999999 * s126b)))) + ((s1273 * 0.0500000007) * sin((((s126c * 13.0) + (s126b * 9.0)) + (s126a * 2.0)))))));
float s1275 = floor(s1274);
float s1276 = f_caso(vec2_ctor((s1275 + 0.5), (s126a + 0.5)));
float s1277 = f_caso(vec2_ctor(((s126a * 3.0) + 1.5), (s1275 + 7.5)));
float s1278 = max((fwidth(s1274) * exp2(_uuScarto)), 0.00100000005);
float s1279 = f_caso(vec2_ctor((floor((s1274 / 5.0)) + 0.5), (s126a + 9.5)));
float s127a = step(floor((_uvUvp.y * 16.0)), 0.5);
float s127b = (s11c8 * (1.0 - smoothstep(0.5, 1.39999998, s1278)));
if ((s126d == 2.0))
{
float s127c = (s11c8 * (1.0 - s127b));
(s1276 = lerp(s1276, (0.349999994 + (0.300000012 * frac((s126a * 0.617999971)))), (0.730000019 * s127c)));
(s1277 = lerp(s1277, 0.5, (0.519999981 * s127c)));
}
if ((s11c7 < 14.0))
{
float s127d = max((fwidth(s126c) * exp2(_uuScarto)), 0.00400000019);
float s127e = smoothstep(lerp(0.550000012, 0.219999999, s127a), 1.0, s126c);
float s127f = smoothstep(0.289999992, 0.50999999, abs((s126b - 0.5)));
float s1494 = {0};
if ((s1270 > 0.5))
{
(s1494 = (0.460000008 + (0.540000021 * s1276)));
}
else
{
(s1494 = (0.660000026 + (0.340000004 * s1276)));
}
float s1280 = (clamp((((lerp(s1494, (1.0 - (0.460000008 * ((0.349999994 * s1276) + (0.649999976 * s1279)))), s1273) - s126c) / s127d) + 0.5), 0.0, 1.0) * clamp((((s126c - (lerp(lerp(0.159999996, 0.0700000003, s127a), 0.300000012, ((step(1.5, s126d) * step(s126d, 2.5)) * step(0.5, s1271))) * s1277)) / s127d) + 0.5), 0.0, 1.0));
float s1495 = {0};
if ((s1271 < 0.5))
{
(s1495 = 0.620000005);
}
else
{
float s1496 = {0};
bool s1497 = (s126d > 1.5);
if (s1497)
{
(s1497 = (s126d < 2.5));
}
if (s1497)
{
(s1496 = 0.340000004);
}
else
{
(s1496 = 0.540000021);
}
(s1495 = s1496);
}
float s1281 = (s1495 - ((lerp(0.460000008, 0.219999999, (step(1.5, s126d) * step(s126d, 2.5))) * max(max(s127e, (s127f * smoothstep(0.119999997, 0.5, s126c))), ((s1273 * 0.550000012) * smoothstep(0.100000001, 0.449999988, s126c)))) * (0.349999994 + lerp(s1277, ((s1279 * 0.600000024) + (s1277 * 0.600000024)), s1273))));
float s1282 = (((s1281 - abs((frac(s1274) - 0.5))) / s1278) + 0.5);
(s1280 *= lerp(lerp(1.0, min(1.0, (2.0 * s1281)), s11c8), clamp(s1282, 0.0, 1.0), s127b));
if ((s1280 < 0.119999997))
{
discard;
}
(s1016 = smoothstep(0.119999997, 0.75, s1280));
}
float s1498 = {0};
bool s1499 = (s126d > 1.5);
if (s1499)
{
(s1499 = (s126d < 2.5));
}
if (s1499)
{
(s1498 = 0.720000029);
}
else
{
float s149a = {0};
if ((s1271 < 0.5))
{
(s149a = 0.74000001);
}
else
{
(s149a = 0.360000014);
}
(s1498 = s149a);
}
float s149b = {0};
if ((s126e > 2.5))
{
(s149b = 1.20000005);
}
else
{
float s149c = {0};
if ((s126e > 1.5))
{
(s149c = 0.720000029);
}
else
{
(s149c = 1.0);
}
(s149b = s149c);
}
float s1547 = (abs((frac(s1274) - 0.5)) * 2.0);
(s11c6 = ((((((s126f * lerp(lerp(s1498, 0.899999976, s127a), 1.0, smoothstep(0.0, 0.419999987, s126c))) * lerp(1.0, (0.620000005 + (0.75999999 * s1276)), (0.25 + (0.75 * s127b)))) * lerp(1.0, (0.74000001 + (0.519999981 * s1279)), (s1273 * (0.400000006 + (0.600000024 * s11c8))))) * (1.0 - ((0.300000012 * s127b) * (s1547 * s1547)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s1274 * 0.449999988) * 11.0) / s1272) + s126a), (s126c * 9.0)))))) * s149b));
(s11c6 += ((s126f * 0.100000001) * smoothstep(0.550000012, 1.0, s126c)));
float s149d = {0};
bool s149e = (s126e > 1.5);
if (s149e)
{
(s149e = (s126e < 2.5));
}
if (s149e)
{
(s149d = 0.449999988);
}
else
{
(s149d = 1.0);
}
(s1015 = ((s149d * smoothstep(0.0199999996, 0.300000012, s126c)) * (0.600000024 + (0.800000012 * s1276))));
(scbc = 0.680000007);
{
float s1283 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s1283 > 0.00999999978))
{
float s149f = {0};
bool s14a0 = (s126d > 1.5);
if (s14a0)
{
(s14a0 = (s126d < 2.5));
}
if (s14a0)
{
(s149f = 1.0);
}
else
{
(s149f = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s1284 = ((s149f * s1283) * smoothstep(0.300000012, 0.949999988, ((s126c + (0.5 * (s1276 - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s11c6 = lerp(s11c6, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s1284)));
(s1015 *= (1.0 - s1284));
}
}
(scbe = lerp(lerp(0.449999988, 0.949999988, s127a), 1.0, smoothstep(0.0, 0.5, s126c)));
float3 s1285 = f_fibraCapelli(s126b, s126c, s126a, s127b, s1270, s1272);
(s11c6 *= (s1285.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s126c)), s11c8)));
if ((s126d == 2.0))
{
float s1286 = smoothstep(0.200000003, 0.699999988, dot(s126f, float3(0.213, 0.714999974, 0.0719999969)));
float s1287 = max(s11c6.x, max(s11c6.y, s11c6.z));
float s1288 = smoothstep(0.0199999996, 0.300000012, s126c);
float s1289 = smoothstep(0.579999983, 0.980000019, s126c);
(s11c6 *= lerp(1.0, ((0.779999971 + (0.219999999 * s1288)) / (1.0 + (0.670000017 * max(0.0, (s1287 - 0.400000006))))), s11c8));
(s1015 *= lerp(1.0, (lerp(0.689999998, 0.340000004, s1286) * (1.0 - (0.419999987 * s1289))), s11c8));
(scbc += (0.0799999982 * s11c8));
(s1016 *= lerp(1.0, ((0.600000024 + (0.400000006 * s1288)) * (1.0 - (0.319999993 * s1289))), s11c8));
}
bool s14a1 = (s126e > 3.5);
if (s14a1)
{
(s14a1 = (s126d == 1.0));
}
if (s14a1)
{
(s11c6 *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s126c)));
(scbc = 0.75999999);
(s1015 *= 0.25999999);
}
(s1013 = vec3_ctor(((frac(s1274) - 0.5) + s1285.y), ((s1276 - 0.5) + s1285.z), s127b));
}
}
else
{
if ((s11c4 == 6))
{
float3 s128a = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s128b = f_tinta(0.0);
float s128c = ((s128a.y * 0.949999988) + ((s128a.x - 0.5) * 1.5));
bool s14a2 = (s11c7 < 14.0);
if (s14a2)
{
(s14a2 = (s128c < 0.340000004));
}
if (s14a2)
{
discard;
}
{
float s128d = f_grezza(56.0).w;
bool s14a3 = (s128d > 0.200000003);
if (s14a3)
{
(s14a3 = (s128d < 0.5));
}
if (s14a3)
{
float s14a4 = {0};
if ((s128d > 0.349999994))
{
(s14a4 = 1.24000001);
}
else
{
(s14a4 = 1.0);
}
float s128e = s14a4;
float s128f = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s128e));
if ((abs((_uvRest.y - s128f)) < (0.0329999998 * s128e)))
{
discard;
}
}
bool s14a5 = (s128d > 0.5);
if (s14a5)
{
float s14a6 = {0};
if ((s128d > 0.899999976))
{
(s14a6 = 1.64999998);
}
else
{
(s14a6 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s14a5 = (_uvRest.y > s14a6));
}
if (s14a5)
{
discard;
}
}
{
float s1290 = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s1291 = ((f_onde(vec2_ctor((s1290 * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s1290 * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s128a.x = lerp(s128a.x, clamp(((s128a.x * 0.550000012) + (s1291 * 0.550000012)), 0.0, 1.0), s11c8));
}
(s11c6 = ((s128b.xyz * ((0.200000003 + ((1.54999995 * s128a.x) * s128a.x)) + (0.150000006 * s128a.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(scbc = lerp(0.620000005, 0.460000008, s128a.x));
(scbf = 0.349999994);
(scc1 = ((s128a.x * 0.00219999999) * s11c8));
(scbe *= (0.449999988 + (0.550000012 * s128a.x)));
}
else
{
float3 s1292 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s11c3, 7)))).xyz;
float4 s1293 = f_tinta(0.0);
if (s11c5)
{
float3 s1294 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s1293 = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s1295 = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s1293.xyz = lerp(s1293.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s1294 - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s1295)), smoothstep(1.04999995, 0.850000024, (length(((s1294 - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s1295)))));
(s1293.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s1294 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s11c6 = s1293.xyz);
(scbc = s1293.w);
bool s1296 = (s11c3 < 6);
bool s14a7 = s11cd;
if (s14a7)
{
(s14a7 = (s11c3 < 2));
}
if (s14a7)
{
(s1292.y = 0.0);
}
float s14a8 = {0};
if ((s11c4 == 15))
{
(s14a8 = 0.620000005);
}
else
{
(s14a8 = 1.0);
}
(scbb = s14a8);
float4 s1297 = f_tinta(1.0);
float4 s1298 = f_tinta(2.0);
float4 s1299 = f_tinta(3.0);
if ((s11c4 == 2))
{
bool s14a9 = (s11c3 == 2);
if (s14a9)
{
(s14a9 = (_uvUvp.y > 0.977999985));
}
bool s129a = s14a9;
bool s14ab = (s11c3 == 2);
if (s14ab)
{
(s14ab = (_uvUvp.y > 0.644999981));
}
bool s14aa = s14ab;
if (s14aa)
{
(s14aa = (!s129a));
}
bool s129b = s14aa;
float s129c = abs(_uvRest.x);
float2 s14ac = {0, 0};
if ((s11c3 == 2))
{
float2 s14ad = {0, 0};
if (s129b)
{
(s14ad = vec2_ctor((atan_emu((((s129c + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), lerp((_uvRest.y * 11.0), (((_uvRest.y - s129c) * 7.5999999) + 6.21000004), smoothstep(0.170000002, 0.25999999, s129c))));
}
else
{
(s14ad = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s14ac = s14ad);
}
else
{
(s14ac = (_uvRest.xy * 11.0));
}
float2 s129d = s14ac;
bool s14ae = s129a;
if (s14ae)
{
(s14ae = (_uvUvp.x > 0.119999997));
}
if (s14ae)
{
(s129d += float2(0.310000002, 0.430000007));
}
float2 s129e = frac(s129d);
float2 s129f = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s129e) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s129e));
float2 s12a0 = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s129e) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s129e));
float s12a1 = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s11c9.x + s11c9.y) * 0.219999999))))), s11c8);
(s11c6 = lerp(s11c6, s1297.xyz, ((0.5 * s129f.x) * s12a1)));
(s11c6 = lerp(s11c6, s1297.xyz, ((0.5 * s129f.y) * (1.79999995 - s12a1))));
(s11c6 = lerp(s11c6, s1298.xyz, (0.600000024 * max(s12a0.x, s12a0.y))));
}
else
{
if ((s11c4 == 3))
{
bool s14af = (s11c3 == 2);
if (s14af)
{
(s14af = (_uvUvp.y > 0.644999981));
}
bool s12a2 = s14af;
float s12a3 = abs(_uvRest.x);
float s12a4 = ((((s12a3 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s14b0 = {0};
if (s12a2)
{
(s14b0 = lerp(_uvRest.y, (1.42999995 - s12a4), smoothstep(0.0, 0.075000003, (s12a4 + 0.0120000001))));
}
else
{
(s14b0 = _uvRest.y);
}
float s12a5 = s14b0;
float s12a6 = (atan_emu((((s12a3 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s12a4 * 0.149000004))) * 0.636600018);
float s12a7 = step(abs((s12a5 - 1.34000003)), 0.0549999997);
float s12a8 = (step(abs((s12a5 - 1.26199996)), 0.00999999978) + step(abs((s12a5 - 1.41799998)), 0.00999999978));
float s14b1 = {0};
if (s12a2)
{
(s14b1 = (s12a6 + 0.5));
}
else
{
(s14b1 = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s12a9 = vec2_ctor(s14b1, (((s12a5 - 1.34000003) / 0.109999999) + 0.5));
float s12aa = (s12a7 * f_norve(s12a9));
(s12aa = max(s12aa, (s12a8 * step(0.5, frac(((s12a9.x * 6.0) + (step(0.5, frac((s12a5 * 100.0))) * 0.5)))))));
float s14b2 = {0};
if (s12a2)
{
(s14b2 = (s12a6 * 3.0));
}
else
{
(s14b2 = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s12ab = (((1.0 - s12a7) * step(length((frac(vec2_ctor(s14b2, (s12a5 * 24.0))) - 0.5)), 0.109999999)) * step(s12a5, 1.24000001));
(s11c6 = lerp(s11c6, s1297.xyz, clamp((s12aa + s12ab), 0.0, 1.0)));
(s11c6 = lerp(s11c6, s1298.xyz, (s12a8 * (1.0 - s12aa))));
}
else
{
if ((s11c4 == 4))
{
float s12ac = (_uvRest.y + (_uvRest.x * 0.550000012));
float s12ad = frac(((s12ac * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s14b3 = {0, 0, 0};
if ((s12ad < 0.300000012))
{
(s14b3 = s1293.xyz);
}
else
{
float3 s14b4 = {0, 0, 0};
if ((s12ad < 0.5))
{
(s14b4 = s1297.xyz);
}
else
{
float3 s14b5 = {0, 0, 0};
if ((s12ad < 0.620000005))
{
(s14b5 = s1298.xyz);
}
else
{
float3 s14b6 = {0, 0, 0};
if ((s12ad < 0.800000012))
{
(s14b6 = s1299.xyz);
}
else
{
(s14b6 = s1293.xyz);
}
(s14b5 = s14b6);
}
(s14b4 = s14b5);
}
(s14b3 = s14b4);
}
(s11c6 = s14b3);
float s12ae = (step(0.800000012, s12ad) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s11c6 = lerp(s11c6, s1298.xyz, s12ae));
}
else
{
if ((s11c4 == 12))
{
float2 s12af = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s12b0 = floor(s12af);
float2 s12b1 = ((frac(s12af) - 0.5) - ((vec2_ctor(f_caso(s12b0), f_caso((s12b0 + 9.0))) - 0.5) * 0.5));
float s12b2 = length(s12b1);
float s12b3 = atan_emu(s12b1.y, s12b1.x);
float s12b4 = smoothstep(0.0199999996, -0.0199999996, ((s12b2 - 0.200000003) - (0.0599999987 * cos((s12b3 * 5.0)))));
(s11c6 = lerp(s11c6, s1298.xyz, (s12b4 * 0.899999976)));
(s11c6 = lerp(s11c6, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s12b2)));
}
else
{
if ((s11c4 == 13))
{
float2 s12b5 = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s12b6 = ((f_onde(s12b5) * 0.699999988) + (f_onde((s12b5 * 2.29999995)) * 0.300000012));
(s11c6 = lerp(s11c6, s1297.xyz, smoothstep(0.5, 0.519999981, s12b6)));
}
else
{
if ((s11c4 == 14))
{
float2 s12b7 = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s12b8 = floor(s12b7);
float2 s12b9 = (frac(s12b7) - 0.5);
float s12ba = length((s12b9 + ((vec2_ctor(f_caso(s12b8), f_caso((s12b8 + 3.0))) - 0.5) * 0.400000006)));
(s11c6 = lerp(s11c6, s1297.xyz, ((smoothstep(0.400000006, 0.340000004, s12ba) * smoothstep(0.159999996, 0.219999999, s12ba)) * step(0.25, (f_caso((s12b8 + 5.0)) + (0.300000012 * sin((atan_emu(s12b9.y, s12b9.x) * 3.0))))))));
(s11c6 = lerp(s11c6, ((s1298.xyz * 0.600000024) + (s11c6 * 0.300000012)), smoothstep(0.200000003, 0.140000001, s12ba)));
}
else
{
if ((s11c4 == 16))
{
(s11c6 = lerp(s11c6, s1297.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s14b7 = s1296;
if (s14b7)
{
(s14b7 = (s11c4 != 5));
}
if (s14b7)
{
bool s12bb = (s11c3 == 5);
bool s12bc = (s11c3 == 2);
bool s14bb = (!s12bc);
if (s14bb)
{
(s14bb = (!s12bb));
}
bool s14ba = s14bb;
if (s14ba)
{
(s14ba = (s11c4 != 4));
}
bool s14b9 = s14ba;
if (s14b9)
{
(s14b9 = (s11c4 != 13));
}
bool s14b8 = s14b9;
if (s14b8)
{
(s14b8 = (s11c4 != 14));
}
if (s14b8)
{
(s11c6 = lerp(s11c6, s1297.xyz, smoothstep(0.400000006, 0.600000024, s1292.x)));
}
if (s12bb)
{
(s1014 = f_dirndl(s11c6, s1297.xyz, s1299.xyz, s11c8));
if ((_uvRest.y > 0.99000001))
{
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.800000012));
(scbe = lerp(scbe, 1.0, 0.699999988));
}
}
else
{
if ((!s12bc))
{
(s11c6 = lerp(s11c6, s1298.xyz, smoothstep(0.400000006, 0.600000024, s1292.y)));
}
}
bool s14bf = s12bc;
if (s14bf)
{
(s14bf = (_uvUvp.y < 0.977999985));
}
bool s14be = s14bf;
if (s14be)
{
(s14be = (s1299.w > 0.0199999996));
}
bool s14bd = s14be;
if (s14bd)
{
(s14bd = (_uvRest.y < 1.53999996));
}
bool s14bc = s14bd;
if (s14bc)
{
(s14bc = (abs(_uvRest.x) < 0.170000002));
}
if (s14bc)
{
float s12bd = abs(_uvRest.x);
float s14c0 = {0};
if ((_uvRest.z > 0.0))
{
(s14c0 = 0.0879999995);
}
else
{
(s14c0 = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s12be = s14c0;
float s12bf = max((fwidth(s12bd) * exp2(_uuScarto)), 0.00039999999);
float s12c0 = smoothstep((0.0175000001 + s12bf), (0.0175000001 - s12bf), abs((s12bd - s12be)));
float s12c1 = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s12c0 = max(s12c0, (smoothstep((0.0189999994 + s12c1), (0.0189999994 - s12c1), abs((_uvRest.y - 1.28499997))) * step(s12bd, 0.0879999995))));
}
float s12c2 = (((smoothstep(0.0144999996, 0.0135000004, abs((s12bd - s12be))) * smoothstep(0.0115, 0.0125000002, abs((s12bd - s12be)))) * s11c8) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s11c6 = lerp(s11c6, ((s1299.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s12c2))), s12c0));
(scbc = lerp(scbc, 0.5, s12c0));
(scc1 += (s12c0 * 0.00159999996));
}
else
{
bool s14c2 = s12bc;
if (s14c2)
{
(s14c2 = (s11c4 == 2));
}
bool s14c1 = s14c2;
if (s14c1)
{
(s14c1 = (s1292.y > 0.5));
}
if (s14c1)
{
(s11c6 *= 0.800000012);
}
}
bool s14c3 = (s11c3 == 1);
if (s14c3)
{
(s14c3 = (s1292.z > 0.5));
}
if (s14c3)
{
(s11c6 = (s1297.xyz * 0.699999988));
}
}
bool s14c5 = (s11c4 == 1);
if ((!s14c5))
{
(s14c5 = (s11c4 == 3));
}
bool s14c4 = s14c5;
if ((!s14c4))
{
bool s14c8 = (s11c3 == 7);
if (s14c8)
{
(s14c8 = (s11c4 == 0));
}
bool s14c7 = s14c8;
if (s14c7)
{
(s14c7 = (_uvChi.x > 34.5));
}
bool s14c6 = s14c7;
if (s14c6)
{
(s14c6 = (_uvChi.x < 39.5));
}
(s14c4 = s14c6);
}
if (s14c4)
{
float2 s12c3 = (s11c9 * float2(0.200000003, 0.239999995));
float s12c4 = abs((frac(s12c3.x) - 0.5));
float s12c5 = (sqrt(max(0.0, (0.25 - (s12c4 * s12c4)))) * (0.699999988 + (0.300000012 * sin(((s12c3.y + (s12c4 * 1.39999998)) * 6.28299999)))));
(scc1 = (((s12c5 * 0.00159999996) * s11c8) * step(float_ctor_int(s11c3), 6.0)));
(s11c6 *= lerp(1.0, (0.720000029 + (0.620000005 * s12c5)), s11c8));
(scbc = 0.920000017);
(scbf = 0.550000012);
}
else
{
if ((s11c4 == 5))
{
float s12c6 = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s12c7 = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s11c3 < 6))
{
(s11c6 = lerp(s11c6, s1297.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s11c3), 2.0))));
}
(s11c6 *= lerp(0.949999988, ((0.5 + (0.550000012 * s12c6)) + (0.349999994 * s12c7)), ((s11c8 * 0.600000024) + 0.400000006)));
(scc1 = (((s12c6 * 0.00200000009) + (s12c7 * 0.00300000003)) * s11c8));
(scbc = 0.970000029);
(scbf = 1.0);
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s11c4 == 11))
{
float s12c8 = ((f_onde((s11c9 * 0.159999996)) * 0.600000024) + (f_onde((s11c9 * 0.449999988)) * 0.400000006));
(s11c6 *= (0.75 + (0.400000006 * s12c8)));
(scc1 = ((s12c8 * 0.000600000028) * s11c8));
(scbc = (0.620000005 + (0.200000003 * s12c8)));
float s14c9 = {0};
if ((s11c3 == 4))
{
(s14c9 = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s14c9 = 0.0);
}
float s12c9 = s14c9;
(s11c6 *= (1.0 + (0.0 * s12c9)));
bool s14ca = (s11c3 == 4);
if (s14ca)
{
(s14ca = (_uvChi.x == 20.0));
}
if (s14ca)
{
f_cuoioGente(s11c6, max((fwidth(s11c9.x) * exp2(_uuScarto)), (fwidth(s11c9.y) * exp2(_uuScarto))), s11c8);
}
}
else
{
if ((s11c4 == 17))
{
(scbc = 0.949999988);
(scbf = 0.5);
float s12ca = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s11c6 *= (0.879999995 + (0.200000003 * s12ca)));
(scc1 = ((s12ca * 0.00039999999) * s11c8));
}
else
{
float4 s12cb = f_grezza(59.0);
float s12cc = {0};
float s12cd = step(0.5, s12cb.z);
float s12ce = max((fwidth(s11c9.x) * exp2(_uuScarto)), (fwidth(s11c9.y) * exp2(_uuScarto)));
float s12cf = (1.0 - smoothstep(0.280000001, 0.75, s12ce));
float s12d0 = (1.0 - smoothstep(1.20000005, 4.0, s12ce));
float s12d1 = f_onde((s11c9 * 0.0350000001));
float s12d2 = ((f_onde((s11c9 * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s11c9 * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s12d3 = (1.0 - (abs(((f_onde(((s11c9 * 0.061999999) + 3.0)) + (0.5 * f_onde((s11c9 * 0.150000006)))) - 0.75)) * 1.60000002));
float s12d4 = sin(((s11c9.x + s11c9.y) * 3.5999999));
float s12d5 = max(smoothstep(0.419999987, 0.469999999, abs((frac((s11c9.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s11c9.y / 6.0)) - 0.5))));
if ((s11c4 == 15))
{
(scc1 = ((((0.000479999988 * s12d3) * s12d0) + (0.000300000014 * f_onde((s11c9 * 0.219999999)))) * s11c8));
(scbc = (0.620000005 + (0.119999997 * (s12d2 - 0.5))));
(scbf = 0.119999997);
(s12cc = (((0.899999976 + (0.159999996 * s12d1)) * (1.0 + ((s12d4 * 0.0700000003) * s12cf))) * lerp(1.0, (0.899999976 + (0.200000003 * s12d2)), s12d0)));
}
else
{
(scc1 = ((((lerp((s12d4 * 5.99999985e-05), (s12d5 * 9.99999975e-05), s12cd) * s12cf) + ((lerp(0.000220000002, 0.000620000006, s12cd) * s12d3) * s12d0)) + (0.000549999997 * f_onde((s11c9 * float2(0.0500000007, 0.0340000018))))) * s11c8));
(s12cc = (((0.899999976 + (0.159999996 * s12d1)) * lerp(1.0, (0.800000012 + (0.400000006 * s12d2)), (s12d0 * 0.800000012))) * (1.0 + (lerp((s12d4 * 0.100000001), ((-s12d5) * 0.129999995), s12cd) * s12cf))));
(scbc = clamp((max(scbc, lerp(0.819999993, 0.699999988, s12cd)) + (0.100000001 * (s12d2 - 0.5))), 0.600000024, 0.949999988));
(scbf = lerp(0.300000012, 0.100000001, s12cd));
}
bool s14cc = (s11c3 < 2);
if (s14cc)
{
(s14cc = (_uvChi.x == 15.0));
}
bool s14cb = s14cc;
if (s14cb)
{
bool s14cd = (s11c4 == 0);
if ((!s14cd))
{
(s14cd = (s11c4 == 15));
}
(s14cb = s14cd);
}
if (s14cb)
{
f_giaccaNeve_int(s11c6, s1293.xyz, s1297.xyz, s1299.xyz, (int_ctor(((s12cb.w * 255.0) + 0.5)) - 1), (s11c4 == 15), (s12cd > 0.5), s12ce, s11c8, s12d2, s12d3, smoothstep(0.400000006, 0.600000024, s1292.y));
}
bool s14cf = (s11c3 == 2);
if (s14cf)
{
(s14cf = (_uvChi.x == 15.0));
}
bool s14ce = s14cf;
if (s14ce)
{
bool s14d0 = (s11c4 == 0);
if ((!s14d0))
{
(s14d0 = (s11c4 == 2));
}
(s14ce = s14d0);
}
if (s14ce)
{
float4 s12d6 = f_grezza(19.0);
int s12d7 = int_ctor(((s12d6.w * 255.0) + 0.5));
if ((_uvUvp.y > 0.977999985))
{
f_collettoGente(s11c6, (_uvUvp.x > 0.5), s12ce, s11c8);
}
else
{
bool s14d1 = (s12d7 > 0);
if (s14d1)
{
(s14d1 = (s12d7 < 4));
}
if (s14d1)
{
f_camiciaGente_int(s11c6, f_lin_float4(s12d6), s12d7, s12ce, s11c8, (s1299.w > 0.0199999996));
}
}
}
bool s14d3 = (s11c3 == 3);
if (s14d3)
{
(s14d3 = (_uvChi.x == 25.0));
}
bool s14d2 = s14d3;
if (s14d2)
{
bool s14d5 = (s11c4 == 0);
if ((!s14d5))
{
(s14d5 = (s11c4 == 4));
}
bool s14d4 = s14d5;
if ((!s14d4))
{
(s14d4 = (s11c4 == 19));
}
(s14d2 = s14d4);
}
if (s14d2)
{
float4 s12d8 = f_grezza(29.0);
int s14d6 = {0};
if ((s11c4 == 0))
{
(s14d6 = (int_ctor(((s12d8.w * 255.0) + 0.5)) - 1));
}
else
{
(s14d6 = -1);
}
int s12d9 = s14d6;
if ((s12d9 < 7))
{
f_calzoniNeve_int(s11c6, s1293.xyz, f_lin_float4(s12d8), s12d9, s12ce, s11c8, s12d2);
}
}
(s11c6 *= s12cc);
}
}
}
}
if (s11c5)
{
float3 s12da = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s12db = length(((s12da - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s12dc = length(((s12da - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s12dd = max((abs((s12da.x - 0.00899999961)) / 0.00850000046), max((abs((s12da.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s12da.z) / 0.00100000005)));
bool s14d7 = (s12db < 1.0);
if ((!s14d7))
{
(s14d7 = (s12dc < 1.0));
}
if (s14d7)
{
(s11c6 = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s14d8 = {0};
if ((s12db < 1.0))
{
(s14d8 = 0.0599999987);
}
else
{
(s14d8 = 0.319999993);
}
(scbc = s14d8);
(scc1 = 0.0);
(scbf = 0.0);
}
else
{
if ((s12dd < 1.0))
{
(s11c6 = f_lin_float4(f_grezza(39.0)));
(scbc = 0.300000012);
(scc1 = 0.0);
(scbf = 0.0);
}
}
}
if ((s11c3 == 5))
{
(scc1 += s1014);
}
bool s14d9 = s11cc;
if (s14d9)
{
(s14d9 = (_uvCav > -5.0));
}
if (s14d9)
{
float s14da = {0};
if ((_uvChi.x > 45.5))
{
(s14da = 0.400000006);
}
else
{
(s14da = 1.0);
}
float s12de = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s14da, _uvCopre.z);
(scbe *= lerp(0.349999994, 1.0, s12de));
(s11c6 *= lerp(0.550000012, 1.0, s12de));
}
bool s14db = s11cc;
if (s14db)
{
(s14db = (s11c8 > 0.00999999978));
}
if (s14db)
{
(scc1 += f_cappuccio(s11c6, (_uvChi.x - 45.0), (s11c4 == 15), s11c8));
}
bool s14df = (_uvChi.x >= 15.0);
if (s14df)
{
(s14df = (_uvChi.x <= 25.0));
}
bool s14de = s14df;
if ((!s14de))
{
(s14de = (_uvChi.x == 45.0));
}
bool s14dd = s14de;
if (s14dd)
{
(s14dd = (s11c3 < 6));
}
bool s14dc = s14dd;
if (s14dc)
{
(s14dc = (s11c4 != 5));
}
if (s14dc)
{
float s14e0 = {0};
if ((_uvChi.x == 25.0))
{
(s14e0 = 0.850000024);
}
else
{
(s14e0 = 0.800000012);
}
float s12df = s14e0;
float s14e1 = {0};
if ((s11c4 == 15))
{
(s14e1 = 0.720000029);
}
else
{
(s14e1 = s12df);
}
(scbc = max(scbc, s14e1));
}
if ((s11c4 == 19))
{
float3 s12e0 = (s1298.xyz * (0.879999995 + (0.219999999 * f_onde((s11c9 * 0.5)))));
float s12e1 = abs(_uvRest.x);
float s12e2 = _uvRest.y;
bool s14e2 = (s11c3 != 13);
if (s14e2)
{
(s14e2 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) == 28));
}
if (s14e2)
{
(s11c6 = f_mimeticaGente(s11c6, s1297.xyz));
}
bool s14e3 = (s11c3 == 0);
if (s14e3)
{
(s14e3 = (_uvCav < 1.01999998));
}
if (s14e3)
{
bool s12e3 = (_uvUvp.y > 0.644999981);
bool s14e4 = (_uvRest.z > 0.0);
if (s14e4)
{
(s14e4 = (!s12e3));
}
bool s12e4 = s14e4;
float s12e5 = ((((s12e1 - 0.209999993) * 0.694999993) - ((s12e2 - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s14e5 = {0};
if (s12e3)
{
(s14e5 = (0.075000003 - s12e5));
}
else
{
(s14e5 = -1.0);
}
float s12e6 = s14e5;
float s14e6 = {0};
if (s12e3)
{
(s14e6 = abs((s12e5 - 0.204999998)));
}
else
{
(s14e6 = abs((s12e2 - 1.27499998)));
}
float s12e7 = s14e6;
float s12e8 = max((fwidth(s12e6) * exp2(_uuScarto)), 0.000300000014);
float s12e9 = max((fwidth(s12e7) * exp2(_uuScarto)), 0.000300000014);
(s11c6 = lerp(s11c6, (s1297.xyz * (0.899999976 + (0.159999996 * f_onde((s11c9 * 0.0350000001))))), smoothstep((-s12e8), s12e8, s12e6)));
bool s14e7 = (!s12e3);
if (s14e7)
{
(s14e7 = (s12e2 < 1.24000001));
}
if (s14e7)
{
float s12ea = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s11c6 = lerp(s11c6, s1297.xyz, (smoothstep(s12e8, (-s12e8), s12ea) * step(0.100000001, s12e1))));
}
(s11c6 = lerp(s11c6, s12e0, smoothstep((0.00319999992 + s12e8), (0.00319999992 - s12e8), abs(s12e6))));
(scc1 += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s12e6))) * s11c8));
(s11c6 = lerp(s11c6, s12e0, smoothstep((0.0199999996 + s12e9), (0.0199999996 - s12e9), s12e7)));
float s12eb = smoothstep((0.00499999989 + s12e9), (0.00499999989 - s12e9), abs((s12e7 - 0.0274999999)));
(s11c6 = lerp(s11c6, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s11c9.x + s11c9.y) * 0.5)))))), s12eb));
(scbc = lerp(scbc, 0.340000004, s12eb));
(scbb *= (1.0 - s12eb));
(scbf *= (1.0 - s12eb));
float s12ec = abs((s12e7 - 0.0170000009));
float s12ed = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s12e9), s12ec));
float s12ee = (1.0 - smoothstep(0.000699999975, 0.00300000003, s12e9));
float s12ef = ((s12ed * s12ee) * step(0.370000005, frac((s11c9.x / 3.79999995))));
(scc1 += (((0.000520000001 * s12ef) - (0.000300000014 * s12ed)) * s11c8));
(s11c6 = ((s11c6 * (1.0 - ((0.319999993 * s12ed) * s12ee))) + (s12ef * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s12e4)
{
float2 s12f0 = vec2_ctor((s12e1 - 0.112000003), (s12e2 - 1.21200001));
float2 s12f1 = (abs(s12f0) - float2(0.0460000001, 0.0209999997));
float2 s12f2 = (abs(vec2_ctor((s12e1 - 0.118000001), (s12e2 - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s12f3 = min(abs(max(s12f1.x, s12f1.y)), abs(max(s12f2.x, s12f2.y)));
float s12f4 = min(max(s12f1.x, s12f1.y), max(s12f2.x, s12f2.y));
(s11c6 *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s12f3))));
(scc1 += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s12f4)) * s11c8));
(s11c6 = lerp(s11c6, ((s11c6 * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s12f4 + 0.00449999981))) * step(0.400000006, frac(((s11c9.x + s11c9.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max((fwidth(s11c9.x) * exp2(_uuScarto)), (fwidth(s11c9.y) * exp2(_uuScarto))))))));
float2 s12f5 = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s12f6 = max(abs(s12f5.x), abs(s12f5.y));
float s12f7 = max((fwidth(s12f5.x) * exp2(_uuScarto)), (fwidth(s12f5.y) * exp2(_uuScarto)));
if ((s12f6 < 1.10000002))
{
int s12f8 = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s12f9 = (s1297.xyz * 0.600000024);
float s12fa = (((s12f5.y - 0.620000005) + (abs(s12f5.x) * 0.419999987)) / -0.340000004);
float s12fb = (((step(0.0, s12fa) * step(s12fa, float_ctor_int(s12f8))) * step(abs(s12f5.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s12fa) - 0.419999987))));
(s12f9 = lerp(s12f9, float3(0.74000001, 0.75, 0.769999981), s12fb));
(s12f9 = lerp(s12f9, s12e0, smoothstep((0.860000014 - s12f7), 0.860000014, s12f6)));
(s11c6 = lerp(s11c6, s12f9, smoothstep((1.0 + s12f7), (1.0 - s12f7), s12f6)));
(scc1 += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s12f6)) * s11c8));
}
}
bool s14e8 = s12e3;
if (s14e8)
{
(s14e8 = ((((s12e1 - 0.209999993) * 0.703000009) + ((s12e2 - 1.42799997) * 0.694999993)) > 0.0));
}
if (s14e8)
{
float2 s12fc = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s12e5)), float2(0.0, -0.129999995), 0.519999981);
float s12fd = smoothstep(0.25, 0.75, s12fc.x);
(s11c6 = lerp(s11c6, float3(0.779999971, 0.790000021, 0.800000012), s12fd));
(s11c6 = lerp(s11c6, s12e0, (smoothstep(0.25, 0.75, s12fc.y) * (1.0 - s12fd))));
}
}
else
{
bool s14e9 = (s11c3 == 3);
if (s14e9)
{
(s14e9 = (_uvCav < 1.01999998));
}
if (s14e9)
{
float s12fe = abs((_uvRest.z + 0.0120000001));
float s12ff = max((fwidth(s12fe) * exp2(_uuScarto)), 0.000300000014);
float s1300 = (smoothstep(0.0219999999, 0.0, (abs((s12e2 - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s11c6 = lerp(s11c6, (s1297.xyz * 0.800000012), (s1300 * 0.800000012)));
(s11c6 = lerp(s11c6, s12e0, (smoothstep((0.0209999997 + s12ff), (0.0209999997 - s12ff), s12fe) * step(0.129999995, s12e1))));
}
}
bool s14eb = (s11c3 == 0);
if ((!s14eb))
{
(s14eb = (s11c3 == 3));
}
bool s14ea = s14eb;
if (s14ea)
{
(s14ea = (_uvCav < 1.01999998));
}
if (s14ea)
{
f_divisaGente_int(s11c6, s11c3, max((fwidth(s11c9.x) * exp2(_uuScarto)), (fwidth(s11c9.y) * exp2(_uuScarto))), s11c8);
}
}
bool s14ee = (s11c3 == 0);
if ((!s14ee))
{
(s14ee = (s11c3 == 1));
}
bool s14ed = s14ee;
if ((!s14ed))
{
(s14ed = (s11c3 == 3));
}
bool s14ec = s14ed;
if (s14ec)
{
bool s14f0 = (s11c4 == 0);
if ((!s14f0))
{
(s14f0 = (s11c4 == 15));
}
bool s14ef = s14f0;
if ((!s14ef))
{
(s14ef = (s11c4 == 19));
}
(s14ec = s14ef);
}
if (s14ec)
{
int4 s1301 = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s1301.x > 0))
{
int s1302 = (s1301.x - 1);
float2 s1303 = {0.0, 0.0};
float s1304 = step(0.0, _uvRest.z);
float s1305 = abs(_uvRest.x);
if ((s11c4 != 19))
{
if ((s11c3 < 3))
{
float2 s14f1 = {0, 0};
if ((s1305 > 0.234999999))
{
(s14f1 = float2(0.0, 0.0));
}
else
{
float2 s14f2 = {0, 0};
if ((s1304 > 0.5))
{
float s14f3 = {0};
if ((s11c4 == 15))
{
(s14f3 = 1.37600005);
}
else
{
(s14f3 = 1.35099995);
}
(s14f2 = f_scritta_int(s1302, _uvRest.xy, vec2_ctor(0.0790000036, s14f3), 0.115999997));
}
else
{
float2 s14f4 = {0, 0};
if ((s1301.y > 0))
{
float2 s14f5 = {0, 0};
if ((s1301.y > 2))
{
(s14f5 = float2(0.0, 1.36000001));
}
else
{
float2 s14f6 = {0, 0};
if ((s1301.y > 1))
{
(s14f6 = float2(0.0, 1.20500004));
}
else
{
(s14f6 = float2(0.0, 1.41499996));
}
(s14f5 = s14f6);
}
float s14f7 = {0};
if ((s1301.y > 2))
{
(s14f7 = 0.400000006);
}
else
{
(s14f7 = 0.239999995);
}
(s14f4 = f_scritta_int(s1302, vec2_ctor((-_uvRest.x), _uvRest.y), s14f5, s14f7));
}
else
{
(s14f4 = float2(0.0, 0.0));
}
(s14f2 = s14f4);
}
(s14f1 = s14f2);
}
(s1303 = s14f1);
}
else
{
if ((s1304 > 0.5))
{
(s1303 = f_scritta_int(s1302, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s11c3 == 0))
{
float2 s14f8 = {0, 0};
if ((s1305 > 0.234999999))
{
(s14f8 = float2(0.0, 0.0));
}
else
{
float2 s14f9 = {0, 0};
if ((s1304 > 0.5))
{
(s14f9 = f_scritta_int(s1302, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s14f9 = f_scritta_int(s1302, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s14f8 = s14f9);
}
(s1303 = s14f8);
}
}
float s14fa = {0};
if ((s11c3 < 2))
{
(s14fa = smoothstep(0.400000006, 0.600000024, s1292.x));
}
else
{
(s14fa = 0.0);
}
float s1306 = dot(lerp(s1293.xyz, s1297.xyz, s14fa), float3(0.300000012, 0.550000012, 0.150000006));
float3 s14fb = {0, 0, 0};
bool s14fc = (s11c4 == 19);
if ((!s14fc))
{
(s14fc = (s1306 < 0.219999999));
}
if (s14fc)
{
(s14fb = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s14fb = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s1307 = s14fb;
float s1308 = smoothstep(0.25, 0.75, s1303.x);
(s11c6 = lerp(s11c6, s1307, s1308));
float3 s14fd = {0, 0, 0};
if ((s11c4 == 19))
{
(s14fd = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s14fd = s1307);
}
(s11c6 = lerp(s11c6, s14fd, (smoothstep(0.25, 0.75, s1303.y) * (1.0 - s1308))));
(scbc = lerp(scbc, 0.419999987, s1308));
(scbb *= (1.0 - (0.649999976 * s1308)));
(scc1 += ((s1308 * 0.000300000014) * s11c8));
}
}
if (s11cd)
{
float s1309 = clamp(_uvCav, 0.0, 1.0);
float s130a = clamp((-_uvCav), 0.0, 1.0);
float s130b = dot(s11c6, float3(0.300000012, 0.550000012, 0.150000006));
(s11c6 = lerp(s11c6, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s130b), s11c6, 1.03999996)) * 0.699999988), (s1309 * 0.75)));
(s11c6 = lerp(s11c6, ((lerp(vec3_ctor(s130b), s11c6, 0.860000014) * 1.13) + 0.00600000005), (s130a * 0.699999988)));
(scbe *= (1.0 - (0.449999988 * s1309)));
bool s14fe = (s11c3 == 0);
if ((!s14fe))
{
(s14fe = (s11c3 == 3));
}
if (s14fe)
{
float2 s14ff = {0, 0};
if ((s11c3 == 0))
{
(s14ff = float2(57.0, 1222.0));
}
else
{
(s14ff = float2(52.0, -99.0));
}
float2 s130c = s14ff;
float s130d = min(min(abs((s11c9.y - s130c.x)), abs(((s11c9.y - s130c.x) - 5.0))), min(abs((s11c9.y - s130c.y)), abs(((s11c9.y - s130c.y) + 5.0))));
float s130e = max((fwidth(s11c9.y) * exp2(_uuScarto)), 0.00100000005);
float s130f = ((smoothstep((0.75 + (s130e * 0.5)), 0.349999994, s130d) * step(0.360000014, frac((s11c9.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s130e, (fwidth(s11c9.x) * exp2(_uuScarto))))));
(s11c6 = lerp(s11c6, ((s11c6 * 1.5) + 0.0199999996), (s130f * 0.800000012)));
(scc1 -= ((smoothstep(2.4000001, 0.400000006, s130d) * 0.000349999988) * s11c8));
}
if ((_uvCav > 1.04999995))
{
(s11c6 = lerp(s11c6, ((lerp(vec3_ctor(s130b), s11c6, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(scbc = 0.699999988);
}
}
float s1310 = (1.0 - smoothstep(20.0, 38.0, s11c7));
bool s1501 = (s1310 > 0.00999999978);
if (s1501)
{
(s1501 = (s11c3 < 6));
}
bool s1500 = s1501;
if (s1500)
{
(s1500 = (s11c4 != 5));
}
if (s1500)
{
float s1502 = {0};
if ((s11c4 == 15))
{
(s1502 = 1.79999995);
}
else
{
float s1503 = {0};
if ((s11c3 == 2))
{
(s1503 = 1.39999998);
}
else
{
(s1503 = 1.0);
}
(s1502 = s1503);
}
float s1311 = f_viva_int(s11c3, s1502);
(scc1 += (s1311 * s1310));
float s1312 = (clamp(((-s1311) * 170.0), 0.0, 1.0) * s1310);
(s11c6 *= (1.0 - (0.300000012 * s1312)));
(scbe *= (1.0 - (0.400000006 * s1312)));
}
bool s1504 = (s11c3 < 6);
if (s1504)
{
(s1504 = (s11c3 != 2));
}
if (s1504)
{
float s1313 = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s11c6 = lerp(s11c6, ((s11c6 * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s1313 * (0.349999994 + (0.400000006 * f_onde((s11c9 * 0.0299999993)))))));
}
}
}
}
}
}
}
}
bool s150a = (_uvChi.x > 14.5);
if (s150a)
{
(s150a = (_uvChi.x < 29.5));
}
bool s1509 = s150a;
if ((!s1509))
{
bool s150b = (_uvChi.x > 44.5);
if (s150b)
{
(s150b = (_uvChi.x < 49.5));
}
(s1509 = s150b);
}
bool s1508 = s1509;
if (s1508)
{
(s1508 = (scbd < 0.100000001));
}
bool s1507 = s1508;
if (s1507)
{
bool s150d = (s11c3 < 6);
if ((!s150d))
{
(s150d = (s11c3 == 13));
}
bool s150c = s150d;
if ((!s150c))
{
(s150c = (s11c3 == 7));
}
(s1507 = s150c);
}
bool s1506 = s1507;
if (s1506)
{
(s1506 = (s11c4 != 5));
}
bool s1505 = s1506;
if (s1505)
{
(s1505 = (s11c4 != 20));
}
if (s1505)
{
bool s150f = (s11c3 == 13);
if (s150f)
{
(s150f = (_uvChi.x > 24.5));
}
bool s150e = s150f;
if (s150e)
{
(s150e = (_uvChi.x < 28.5));
}
bool s1314 = s150e;
bool s1315 = ((s11c3 == 3) || s1314);
float s1316 = (1.0 - smoothstep(20.0, 38.0, s11c7));
bool s1510 = s1314;
if (s1510)
{
(s1510 = (s1316 > 0.00999999978));
}
if (s1510)
{
float s1317 = (f_viva_int(3, 1.0) * s1316);
float s1318 = clamp(((-s1317) * 170.0), 0.0, 1.0);
(scc1 += s1317);
(s11c6 *= (1.0 - (0.300000012 * s1318)));
(scbe *= (1.0 - (0.400000006 * s1318)));
}
bool s1511 = s1315;
if (s1511)
{
(s1511 = (!s11cd));
}
if (s1511)
{
float s1319 = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s131a = vec2_ctor(((0.0879999995 + (0.0289999992 * s1319)) - abs(_uvRest.x)), _uvRest.z);
float s131b = (0.238999993 + (0.0670000017 * clamp((((s131a.x / (length(s131a) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s131c = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00079999998);
(s11c6 = lerp(s11c6, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s131b + s131c), (s131b - s131c), _uvRest.y) * smoothstep((0.152999997 - s131c), (0.152999997 + s131c), _uvRest.y))));
}
bool s1512 = (s1316 > 0.00999999978);
if (s1512)
{
bool s1513 = s1315;
if ((!s1513))
{
bool s1515 = (s11c3 < 2);
if (s1515)
{
(s1515 = (s11c4 == 0));
}
bool s1514 = s1515;
if (s1514)
{
(s1514 = (!s11cd));
}
(s1513 = s1514);
}
(s1512 = s1513);
}
if (s1512)
{
float s1516 = {0};
if (s1315)
{
float s1517 = {0};
if (s11cd)
{
(s1517 = 0.159999996);
}
else
{
float s1518 = {0};
if ((s11c3 == 13))
{
(s1518 = 0.75);
}
else
{
(s1518 = 1.0);
}
(s1517 = s1518);
}
(s1516 = (f_cadeCalzone(_uvRest) * s1517));
}
else
{
(s1516 = f_cadeGiacca(_uvRest));
}
float s131d = (s1516 * s1316);
float s131e = clamp(((-s131d) * 200.0), 0.0, 1.0);
(scc1 += s131d);
(s11c6 *= ((1.0 - (0.340000004 * s131e)) + (0.100000001 * clamp((s131d * 300.0), 0.0, 1.0))));
(scbe *= (1.0 - (0.349999994 * s131e)));
}
bool s1519 = s11cd;
if (s1519)
{
(s1519 = (_uvCav < 1.01999998));
}
if (s1519)
{
float s131f = max(s11c6.x, max(s11c6.y, s11c6.z));
float s1320 = (1.0 - smoothstep(0.0399999991, 0.25999999, s131f));
(s11c6 = ((s11c6 * (1.0 + ((0.899999976 * s1320) * max(0.0, (-_uvCav))))) + ((s1320 * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(scbf = lerp(scbf, max(scbf, 0.550000012), s1320));
}
if (s11cb)
{
f_elastico(s11c6);
}
(s11c6 = f_telaVera(s11c6));
}
bool s151a = (s11c4 >= 7);
if (s151a)
{
(s151a = (s11c4 <= 9));
}
if (s151a)
{
(s11c6 = lerp(s11c6, vec3_ctor(dot(s11c6, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s151c = (_uvBianca > 0.00999999978);
if (s151c)
{
bool s151d = (s11c4 >= 7);
if (s151d)
{
(s151d = (s11c4 <= 9));
}
(s151c = (!s151d));
}
bool s151b = s151c;
if (s151b)
{
bool s151e = (_uvCopre.x > 0.5);
if (s151e)
{
bool s151f = (s11c4 == 20);
if ((!s151f))
{
(s151f = (s11c4 == 6));
}
(s151e = s151f);
}
(s151b = (!s151e));
}
if (s151b)
{
float3 s1321 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1322 = dot(normalize(_uvNormal), s1321);
float s1323 = smoothstep(0.119999997, 0.879999995, s1322);
float s1324 = (1.0 - smoothstep(10.0, 34.0, s11c7));
float3 s1520 = {0, 0, 0};
bool s1521 = (_uvChi.x > 44.5);
if (s1521)
{
(s1521 = (_uvChi.x < 49.5));
}
if (s1521)
{
(s1520 = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s1520 = _uvRest);
}
float3 s1325 = s1520;
float s1326 = f_grumi(((s1325 * 30.0) + (_uvChi.y * 7.0)));
float s1327 = f_grumi(((s1325 * 85.0) + 3.0));
float s1522 = {0};
if ((s1324 > 0.00999999978))
{
(s1522 = f_grumi((s1325 * 420.0)));
}
else
{
(s1522 = 0.5);
}
float s1328 = s1522;
float s1329 = ((((_uvBianca * 1.54999995) * s1323) - 0.159999996) - (0.800000012 * ((s1326 * 0.579999983) + (s1327 * 0.419999987))));
float s132a = smoothstep(-0.0120000001, 0.0850000009, s1329);
float s1523 = {0};
if ((s1324 < 0.00999999978))
{
(s1523 = 0.0);
}
else
{
(s1523 = ((max(f_fiocco(((s1325 * 95.0) + (s1327 * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s1322))), (0.800000012 * f_fiocco(((s1325 * 170.0) + s1326), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s1322))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s1324));
}
float s132b = s1523;
(s132a = max(s132a, (s132b * 0.899999976)));
if ((s11c4 == 20))
{
(s132a *= 0.75);
}
(s11c6 = lerp(s11c6, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s1328))), (s132a * 0.970000029)));
(scc1 = lerp(scc1, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s1329)) + ((0.00109999999 * s1327) * step(0.0, s1329))) + (s132b * 0.000899999985)) + (s1328 * 0.000250000012)) * s1324), s132a));
(scc0 = lerp(scc0, float3(0.5, 0.5, 1.0), s132a));
(scbc = lerp(scbc, 0.860000014, s132a));
(scbe = lerp(scbe, 1.0, s132a));
(scbf *= (1.0 - s132a));
(scbd *= (1.0 - s132a));
}
(s11c6 *= lerp(1.0, scbe, 0.349999994));
(s11bf.xyz = s11c6);
(s11bf.w = s1016);
float s132c = clamp(scbc, 0.0500000007, 1.0);
float s132d = scbd;
float s1524 = {0};
if (gl_FrontFacing)
{
(s1524 = 1.0);
}
else
{
(s1524 = -1.0);
}
float s132e = s1524;
float3 s132f = normalize(_uvNormal);
(s132f *= s132e);
float3 s1330 = s132f;
{
float2 s1331 = ((scc0.xy * 2.0) - 1.0);
float3x3 s1332 = f_getTangentFrame((-_uvViewPosition), s132f, _uvUvp);
(s132f = normalize(mul(transpose(s1332), vec3_ctor((s1331 * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s11c7))), sqrt(max(0.0500000007, (1.0 - dot(s1331, s1331))))))));
if ((s11c4 == 20))
{
if ((!gl_FrontFacing))
{
(s132f = (-s132f));
}
(s132f = normalize((s132f + (((s1332[0] * s1013.x) * 0.899999976) * s1013.z))));
float3 s1333 = s1332[1];
float s1334 = (s1013.y * 0.180000007);
(s1013 = normalize(((s1333 + (s132f * s1334)) + 9.99999975e-06)));
}
if ((scc1 != 0.0))
{
float3 s1335 = ddx((-_uvViewPosition));
float3 s1336 = ddy((-_uvViewPosition));
float3 s1337 = cross(s1336, s132f);
float3 s1338 = cross(s132f, s1335);
float s1339 = dot(s1335, s1337);
float3 s133a = (sign(s1339) * ((ddx(scc1) * s1337) + (ddy(scc1) * s1338)));
(s132f = normalize(((abs(s1339) * s132f) + (clamp(s133a, (-abs(s1339)), abs(s1339)) * 1.0))));
}
}
(s11c1 += ((((s11bf.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s132f, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
if ((_uuInsieme > 0.5))
{
f_insieme_(s11bf.xyz, s132c, s132d, s132f);
if ((s1087 > 0.0))
{
(s11bf.w *= (1.0 - s1087));
}
else
{
if ((s1087 < 0.0))
{
(s11bf.w = max(s11bf.w, (((-s1087) * 0.939999998) * (1.0 - smoothstep(20.0, 50.0, _uvFogDepth)))));
}
}
float s1525 = {0};
if ((max(s11c1.x, s11c1.y) > 0.899999976))
{
(s1525 = _uuGiorno.y);
}
else
{
(s1525 = _uuGiorno.x);
}
(s11c1 *= s1525);
}
_sPhysicalMaterial_0 s133b = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s133b._udiffuseColor = s11bf.xyz);
(s133b._udiffuseContribution = (s11bf.xyz * (1.0 - s132d)));
(s133b._umetalness = s132d);
float3 s133c = max(abs(ddx(s1330)), abs(ddy(s1330)));
float s133d = max(max(s133c.x, s133c.y), s133c.z);
(s133b._uroughness = max(s132c, 0.0450000018));
(s133b._uroughness += s133d);
(s133b._uroughness = min(s133b._uroughness, 1.0));
(s133b._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s133b._uspecularColorBlended = lerp(s133b._uspecularColor, s11bf.xyz, s132d));
(s133b._uspecularF90 = 1.0);
float3 s133e = (-_uvViewPosition);
float3 s133f = s132f;
float3 s1526 = {0, 0, 0};
if (_uisOrthographic)
{
(s1526 = float3(0.0, 0.0, 1.0));
}
else
{
(s1526 = normalize(_uvViewPosition));
}
float3 s1340 = s1526;
float3 s1341 = {0.0, 0.0, 0.0};
float s1342 = clamp(dot(s133f, s1340), 0.0, 1.0);
(s133b._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s133b._uroughness, s1342), 0.0).xy);
float s1343 = (s133b._udfg.x + s133b._udfg.y);
(s133b._umultiScatteringCompensation = (1.0 + (s133b._uspecularColorBlended * ((1.0 / s1343) - 1.0))));
_sIncidentLight_0 s1344 = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s1345 = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s1346 = {0, 0, 0, 0, 0, 0};
(s1345 = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s1345, s1344);
(s1346 = _udirectionalLightShadows[0]);
if (_ureceiveShadow)
{
float2 s1347 = abs((_uvDirectionalShadowCoord[0].xy - 0.5));
float s1348 = max(s1347.x, s1347.y);
float s1349 = _udirectionalLightShadows[1]._ushadowIntensity;
float s1527 = {0};
if ((s1349 > 0.0))
{
(s1527 = smoothstep(0.270000011, 0.370000005, s1348));
}
else
{
(s1527 = smoothstep(0.430000007, 0.495000005, s1348));
}
float s134a = s1527;
float s134b = {1.0};
if ((s134a < 1.0))
{
(s134b = f_getShadow_float4(_udirectionalShadowMap[0], s1346._ushadowMapSize, 1.0, s1346._ushadowBias, s1346._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
bool s1528 = (s134a > 0.0);
if (s1528)
{
(s1528 = (s1349 <= 0.0));
}
if (s1528)
{
(s134b = lerp(s134b, 1.0, s134a));
}
else
{
if ((s134a > 0.0))
{
float2 s134c = abs((_uvDirectionalShadowCoord[1].xy - 0.5));
float s134d = (1.0 - smoothstep(0.419999987, 0.49000001, max(s134c.x, s134c.y)));
if ((s134d > 0.0))
{
(s134b = (lerp(s134b, 1.0, s134a) * lerp(1.0, f_getShadow_float4(_udirectionalShadowMap[1], _udirectionalLightShadows[1]._ushadowMapSize, 1.0, _udirectionalLightShadows[1]._ushadowBias, 1.0, _uvDirectionalShadowCoord[1]), (s134a * s134d))));
}
}
}
(s1344._ucolor *= s134b);
}
if ((_uuInsieme > 0.5))
{
(s1344._ucolor *= s104b);
}
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s1344, s133e, s133f, s1340, s1341, s133b, s11c0);
(s1345 = _udirectionalLights[1]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s1345, s1344);
(s1346 = _udirectionalLightShadows[1]);
if ((_uuInsieme > 0.5))
{
(s1344._ucolor *= s104b);
}
float3 s134e = f_getAmbientLightIrradiance(_uambientLightColor);
if ((_uuInsieme > 0.5))
{
float3 s134f = normalize(mul(s133f, transpose(mat3_ctor(_uviewMatrix))));
(s134e = (f_luceCielo(s134f, s104b) * s104a));
bool s1529 = (_uuGiorno.w > 0.00999999978);
if ((!s1529))
{
(s1529 = (_uuLumi[0].w > 0.0));
}
if (s1529)
{
float3 s1350 = (_ucameraPosition + _uvFoschiaDir);
(s134e += ((f_luceCase(s1350, s134f) * _uuGiorno.w) + f_luceLumi(s1350, s134f)));
}
}
(s134e += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s133f));
float3 s1351 = s133f;
float3 s1352 = f_getIndirectLightRadiance(reflect((-s1340), s1351), s1351, s133b._uroughness);
float3 s1353 = {0.0, 0.0, 0.0};
if ((_uuInsieme < 0.5))
{
(s134e += f_getIBLIrradiance(s133f));
}
float3 s1354 = {0, 0, 0};
bool s152a = (_uuInsieme > 0.5);
if (s152a)
{
(s152a = (s133b._uroughness > 0.620000005));
}
if (s152a)
{
(s1354 = ((f_luceCielo(normalize(mul(lerp(reflect((-s1340), s133f), s133f, (s133b._uroughness * s133b._uroughness)), transpose(mat3_ctor(_uviewMatrix)))), s104b) * 0.318309873) * _uenvMapIntensity));
}
else
{
(s1354 = f_getIBLRadiance(s1340, s133f, s133b._uroughness));
}
if ((_uuInsieme > 0.5))
{
(s1354 *= (s104a * (0.449999988 + (0.550000012 * s104b))));
}
(s1352 += s1354);
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s134e, s133e, s133f, s1340, s1341, s133b, s11c0);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s1352, s1353, s133e, s133f, s1340, s1341, s133b, s11c0);
f_luceStoffa__sReflectedLight_0(s11c0, s132f, _uvViewPosition, scbb, s132c, scbf);
(s11c0._uindirectDiffuse *= scbe);
(s11c0._uindirectSpecular *= (scbe * scbe));
bool s152d = (s11c4 == 8);
if (s152d)
{
(s152d = (_uvUvp.x > 0.200000003));
}
bool s152c = s152d;
if (s152c)
{
(s152c = (_uvUvp.y > 0.870000005));
}
bool s152b = s152c;
if (s152b)
{
(s152b = (s11c7 < 5.0));
}
if (s152b)
{
float3 s1355 = normalize(_uvViewPosition);
float s1356 = dot(s132f, normalize((s1355 + float3(-0.360000014, 0.340000004, 0.819999993))));
float s1357 = dot(s132f, normalize((s1355 + float3(0.180000007, -0.349999994, 0.910000026))));
float s1358 = ((1.0 - smoothstep(1.79999995, 5.0, s11c7)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s1359 = clamp((dot((s11c0._uindirectDiffuse + s11c0._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s11bf.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s11c0._uindirectSpecular += ((s1358 * s1359) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s1356)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s1357)))));
}
bool s152e = (s11c4 == 20);
if (s152e)
{
(s152e = (s1015 > 0.0));
}
if (s152e)
{
float3 s135a = normalize(_uvViewPosition);
float3 s135b = normalize((_udirectionalLights[0]._udirection + s135a));
float s135c = clamp((dot(s11c0._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s11bf.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s135d = dot(s1013, s135b);
float s135e = dot(normalize((s1013 - (s132f * 0.159999996))), s135b);
(s11c0._udirectSpecular *= 0.349999994);
(s11c0._udirectSpecular += (((_udirectionalLights[0]._ucolor * s1015) * s135c) * ((0.0399999991 * pow(max(0.0, (1.0 - (s135d * s135d))), 46.0)) + (((s11bf.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s135e * s135e))), 12.0)))));
float3 s135f = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1360 = dot(s1013, normalize((s135f + s135a)));
float s1548 = max(0.0, (1.0 - (s1360 * s1360)));
(s11c0._uindirectSpecular += (((((s1015 * scbe) * s11c0._uindirectDiffuse) / (s11bf.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s1548 * s1548) * s1548) * s1548) * s1548) * s1548) * s1548) * s1548) * s1548)));
}
{
float3 s1361 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1362 = max(0.0, dot(_udirectionalLights[0]._udirection, s1361));
float s1363 = (0.5 - (0.5 * dot(s132f, s1361)));
bool s152f = (s11c4 >= 7);
if (s152f)
{
(s152f = (s11c4 <= 9));
}
bool s1364 = s152f;
float s1530 = {0};
if (s1364)
{
(s1530 = 0.949999988);
}
else
{
(s1530 = 0.25999999);
}
(s11c0._uindirectDiffuse += (((((((s11bf.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s1362) * s1363) * s1530) * lerp(1.0, scbe, 0.600000024)));
if ((scc2 > 0.00999999978))
{
(s11c0._udirectDiffuse *= (1.0 - (0.400000006 * scc2)));
(s11c0._uindirectDiffuse = (lerp(s11c0._uindirectDiffuse, (vec3_ctor(dot(s11c0._uindirectDiffuse, float3(0.333000004, 0.333000004, 0.333000004))) * float3(1.08000004, 1.0, 0.879999995)), (0.699999988 * scc2)) + (((((s11bf.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.170000002, 0.144999996, 0.115000002)) * scc2) * max(0.0, s1362))));
}
if (s1364)
{
float s1365 = dot(s132f, _udirectionalLights[0]._udirection);
float s1531 = {0};
if ((s11c4 == 7))
{
(s1531 = 1.0);
}
else
{
float s1532 = {0};
if ((s11c4 == 8))
{
(s1532 = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s1532 = 0.0);
}
(s1531 = s1532);
}
(s11c0._udirectDiffuse += ((((((s11bf.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s1531)) * smoothstep(-0.319999993, 0.0199999996, s1365)) * smoothstep(0.550000012, 0.0799999982, s1365)) * scbe));
}
}
{
float s1549 = (1.0 - clamp(dot(s132f, normalize(_uvViewPosition)), 0.0, 1.0));
float s1366 = ((s1549 * s1549) * s1549);
(s11c0._uindirectDiffuse *= (1.0 + ((((1.0 - scbb) * scbf) * s1366) * 1.60000002)));
bool s1533 = (s11c4 >= 7);
if (s1533)
{
(s1533 = (s11c4 <= 9));
}
if (s1533)
{
float s1534 = {0};
if ((s11c4 == 7))
{
(s1534 = 0.800000012);
}
else
{
(s1534 = 2.0);
}
(s11c0._udirectDiffuse += (((s11bf.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s1366) * s1534));
}
}
float3 s1367 = (s11c0._udirectDiffuse + s11c0._uindirectDiffuse);
float3 s1368 = (s11c0._udirectSpecular + s11c0._uindirectSpecular);
float3 s1369 = ((s1367 + s1368) + s11c1);
(out_pc_fragColor = vec4_ctor(s1369, s11bf.w));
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
float s136a = (1.0 - exp(((((-_ufogDensity) * _ufogDensity) * _uvFogDepth) * _uvFogDepth)));
if ((_uuInsieme < 0.5))
{
(out_pc_fragColor.xyz = lerp(out_pc_fragColor.xyz, _ufogColor, s136a));
}
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
