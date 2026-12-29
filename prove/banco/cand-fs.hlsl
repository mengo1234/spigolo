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
static float3 s1014 = {0, 0, 0};
static float s1015 = {0.0};
static float s1016 = {0};
static float s1017 = {1.0};
static float s104b = {1.0};
static float s104c = {1.0};
static float s1088 = {0.0};
float3 f_NeutralToneMapping(in float3 sbd9)
{
(sbd9 *= _utoneMappingExposure);
float sbdc = min(sbd9.x, min(sbd9.y, sbd9.z));
float s1372 = {0};
if ((sbdc < 0.0799999982))
{
(s1372 = (sbdc - ((6.25 * sbdc) * sbdc)));
}
else
{
(s1372 = 0.0399999991);
}
float sbdd = s1372;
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
bool s1373 = (sc54 < 0.0599999987);
if ((!s1373))
{
(s1373 = (abs(sc58) > (sc55 * 3.20000005)));
}
if (s1373)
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
float s1374 = {0};
if ((sc6a.x < 0.0))
{
(s1374 = -1.0);
}
else
{
(s1374 = 1.0);
}
float sc6e = s1374;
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
bool s1375 = (sc9b.y > 0.819999993);
if ((!s1375))
{
(s1375 = (sc9b.y < 0.129999995));
}
if (s1375)
{
return 0.0;
}
float s1376 = {0};
if ((sc9b.x < 0.0))
{
(s1376 = -1.0);
}
else
{
(s1376 = 1.0);
}
float sc9e = s1376;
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
bool s1377 = (sca0 > 0.00999999978);
if (s1377)
{
(s1377 = (abs(sc9f) < 0.150000006));
}
if (s1377)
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
float s1378 = {0};
if ((scc4 && scc5))
{
(s1378 = 3.58585858);
}
else
{
(s1378 = 3.5999999);
}
return s1378;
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
bool s1379 = sce4;
if ((!s1379))
{
bool s137a = sce2;
if (s137a)
{
(s137a = (!sce5));
}
(s1379 = s137a);
}
bool sce6 = s1379;
float s137b = {0};
if (sce5)
{
(s137b = 200.0);
}
else
{
(s137b = 0.0);
}
(sce1 -= s137b);
float s137c = {0};
if (sce4)
{
(s137c = 120.0);
}
else
{
float s137d = {0};
if (sce3)
{
(s137d = 154.0);
}
else
{
float s137e = {0};
if (sce2)
{
float s137f = {0};
if (sce5)
{
(s137f = 87.0);
}
else
{
(s137f = 40.0);
}
(s137e = s137f);
}
else
{
float s1380 = {0};
if (sce5)
{
(s1380 = 44.0);
}
else
{
(s1380 = 130.0);
}
(s137e = s1380);
}
(s137d = s137e);
}
(s137c = s137d);
}
float sce7 = s137c;
float s1381 = {0};
if (sce4)
{
(s1381 = 540.0);
}
else
{
float s1382 = {0};
if (sce3)
{
(s1382 = 180.0);
}
else
{
float s1383 = {0};
if (sce2)
{
float s1384 = {0};
if (sce5)
{
(s1384 = 28.0);
}
else
{
(s1384 = 355.0);
}
(s1383 = s1384);
}
else
{
float s1385 = {0};
if ((scdf == 3.0))
{
(s1385 = 19.0);
}
else
{
(s1385 = 116.0);
}
(s1383 = s1385);
}
(s1382 = s1383);
}
(s1381 = s1382);
}
float sce8 = s1381;
float sce9 = (sce0 * sce8);
float s1386 = {0};
if (sce6)
{
(s1386 = 999.0);
}
else
{
(s1386 = min(sce9, (sce8 - sce9)));
}
float scea = s1386;
float sceb = min(sce1, (sce7 - sce1));
float scec = min(scea, sceb);
float2 sced = max(float2(0.0799999982, 0.0799999982), (fwidth(vec2_ctor(sce9, sce1)) * exp2(_uuScarto)));
bool scee = (scea < sceb);
float3 s1387 = {0, 0, 0};
if (sce2)
{
(s1387 = scda);
}
else
{
(s1387 = scd9);
}
float3 scef = s1387;
if (sce4)
{
(scef = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), scd9, 0.119999997));
}
if (sce3)
{
(scef = ((scd9 * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s1388 = {0};
if ((scdf == 3.0))
{
(s1388 = 2.5999999);
}
else
{
(s1388 = 4.0);
}
float scf0 = abs((scec - s1388));
if (sce3)
{
(scf0 = min(scf0, abs((scec - 8.0))));
float scf1 = min(abs((sce1 - 46.0)), abs((sce1 - 108.0)));
bool s1389 = (scf1 < scf0);
if (s1389)
{
(s1389 = (scea > 8.0));
}
if (s1389)
{
(scf0 = scf1);
(scee = false);
}
}
float s138a = {0};
if (scee)
{
(s138a = sced.x);
}
else
{
(s138a = sced.y);
}
float scf2 = s138a;
float s138b = {0};
if (scee)
{
(s138b = sced.y);
}
else
{
(s138b = sced.x);
}
float scf3 = s138b;
float s138c = {0};
if (scee)
{
(s138c = sce1);
}
else
{
(s138c = sce9);
}
float scf4 = s138c;
float3 scf5 = f_puntoTuta(scf0, scf4, f_passoTuta(sce2, sce6), scf2, scf3);
float scf6 = ((1.0 - smoothstep(0.449999988, (1.35000002 + (scf2 * 0.5)), scf0)) * (1.0 - smoothstep(1.45000005, 4.0, scf2)));
float scf7 = (1.0 - smoothstep(0.0, 2.79999995, scec));
(scef *= (((1.0 - (0.209999993 * scf6)) - (0.170000002 * scf7)) - (0.230000004 * scf5.z)));
float scf8 = (1.0 - smoothstep(0.200000003, 1.60000002, abs((scec - 1.60000002))));
float s138d = {0};
if (sce2)
{
(s138d = 0.75999999);
}
else
{
(s138d = 0.239999995);
}
(scef = lerp(scef, lerp(scef, scdb, 0.189999998), (scf8 * s138d)));
float3 scf9 = min(float3(0.779999971, 0.779999971, 0.779999971), ((scef * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(scef = lerp(scef, scf9, scf5.x));
(scdc += ((((0.000260000001 * scf8) - (0.000180000003 * scf6)) + (0.00033000001 * scf5.y)) - (0.000119999997 * scf5.z)));
float s138e = {0};
if (sce2)
{
(s138e = 0.270000011);
}
else
{
(s138e = 0.449999988);
}
float s138f = {0};
if (sce2)
{
(s138f = 0.0);
}
else
{
float s1390 = {0};
if (sce4)
{
(s1390 = 0.25);
}
else
{
(s1390 = 0.140000001);
}
(s138f = s1390);
}
float scfa = ((sce1 * s138e) + (sce9 * s138f));
float scfb = f_intreccioTuta(scfa, (fwidth(scfa) * exp2(_uuScarto)));
float scfc = (f_intreccioTuta(sce9, sced.x) * (1.0 - scf5.x));
float s1391 = {0};
if ((sce4 || sce2))
{
(s1391 = 0.129999995);
}
else
{
(s1391 = 0.0549999997);
}
(scef *= ((1.0 + (scfb * s1391)) + (0.0480000004 * scfc)));
float s1392 = {0};
if (sce2)
{
(s1392 = 0.00026999999);
}
else
{
(s1392 = 9.00000014e-05);
}
(scdc += ((scfb * s1392) + (3.50000009e-05 * scfc)));
float s1393 = {0};
if (sce2)
{
(s1393 = 0.910000026);
}
else
{
float s1394 = {0};
if (sce4)
{
(s1394 = 0.670000017);
}
else
{
float s1395 = {0};
if (sce3)
{
(s1395 = 0.850000024);
}
else
{
(s1395 = 0.810000002);
}
(s1394 = s1395);
}
(s1393 = s1394);
}
(scdd = (((s1393 - (0.0850000009 * scf5.y)) + (0.0350000001 * scfb)) + (0.0179999992 * scfc)));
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
float3 s1396 = {0, 0, 0};
if ((scfe > 1.38300002))
{
(s1396 = sd01);
}
else
{
float3 s1397 = {0, 0, 0};
if ((scfe > 1.35300004))
{
(s1397 = sd02);
}
else
{
(s1397 = sd00);
}
(s1396 = s1397);
}
return s1396;
}
if ((scff == 2))
{
float3 s1398 = {0, 0, 0};
if ((scfe > 1.30400002))
{
(s1398 = sd02);
}
else
{
float3 s1399 = {0, 0, 0};
if ((scfe > 1.17799997))
{
(s1399 = sd01);
}
else
{
(s1399 = sd00);
}
(s1398 = s1399);
}
return s1398;
}
if ((scff == 3))
{
float3 s139a = {0, 0, 0};
if ((scfe > 1.38300002))
{
(s139a = sd01);
}
else
{
(s139a = sd00);
}
return s139a;
}
if ((scff == 4))
{
float3 s139b = {0, 0, 0};
if ((scfe > 1.30400002))
{
(s139b = sd00);
}
else
{
(s139b = sd01);
}
return s139b;
}
if ((scff == 5))
{
float3 s139c = {0, 0, 0};
if ((scfe > 1.30400002))
{
(s139c = sd00);
}
else
{
float3 s139d = {0, 0, 0};
if ((scfe > 1.17799997))
{
(s139d = sd02);
}
else
{
(s139d = sd01);
}
(s139c = s139d);
}
return s139c;
}
if ((scff == 6))
{
float3 s139e = {0, 0, 0};
bool s139f = (scfe > 1.35300004);
if (s139f)
{
(s139f = (scfe < 1.38300002));
}
if (s139f)
{
(s139e = sd02);
}
else
{
(s139e = sd00);
}
return s139e;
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
bool s13a0 = (sd0f > 11.5);
if (s13a0)
{
(s13a0 = (sd0f < 13.5));
}
if (s13a0)
{
float sd12 = (sd10 / 10.0);
(sd11 = lerp(float3(0.300000012, 0.310000002, 0.330000013), float3(0.159999996, 0.165000007, 0.180000007), smoothstep(0.449999988, 0.800000012, sd12)));
(sd0d = 0.850000024);
(sd0e = 0.0);
(sd0c = lerp(0.300000012, 0.460000008, smoothstep(0.5, 0.899999976, sd12)));
return sd11;
}
bool s13a1 = (sd0f > 13.5);
if (s13a1)
{
(s13a1 = (sd0f < 15.5));
}
if (s13a1)
{
(sd11 = float3(0.0219999999, 0.0240000002, 0.0280000009));
(sd0c = 0.439999998);
(sd0e = 0.0);
return sd11;
}
bool s13a2 = (sd0f > 9.5);
if (s13a2)
{
(s13a2 = (sd0f < 11.5));
}
if (s13a2)
{
float sd13 = frac(((sd10 / 1.70000005) + (sd04 * 2.0)));
float sd14 = (smoothstep(0.0500000007, 0.5, sd13) * smoothstep(1.0, 0.550000012, sd13));
(sd11 = (lerp(float3(0.0179999992, 0.0199999996, 0.0250000004), (lerp(sd08, float3(0.5, 0.5, 0.5), 0.300000012) * 0.800000012), step(0.720000029, frac(((sd10 / 5.0999999) - sd04)))) * (0.600000024 + (0.600000024 * sd14))));
(sd0c = 0.779999971);
return sd11;
}
bool s13a3 = (sd0f > 15.5);
if (s13a3)
{
(s13a3 = (sd0f < 17.5));
}
if (s13a3)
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
bool s13a4 = (sd0f > 7.5);
if (s13a4)
{
(s13a4 = (sd0f < 8.5));
}
if (s13a4)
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
bool s13a5 = (sd0f > 3.5);
if (s13a5)
{
(s13a5 = (sd0f < 5.5));
}
bool sd1c = s13a5;
bool s13a6 = (sd0f > 5.5);
if (s13a6)
{
(s13a6 = (sd0f < 7.5));
}
bool sd1d = s13a6;
bool s13a7 = (sd0f > 8.5);
if (s13a7)
{
(s13a7 = (sd0f < 9.5));
}
bool sd1e = s13a7;
bool sd1f = (sd0f > 17.5);
if ((sd1e || sd1f))
{
(sd10 = mod_emu(sd05, 100.0));
}
float s13a8 = {0};
if (sd1b)
{
(s13a8 = 138.0);
}
else
{
float s13a9 = {0};
if (sd1c)
{
(s13a9 = 147.0);
}
else
{
float s13aa = {0};
if (sd1d)
{
(s13aa = 46.0);
}
else
{
float s13ab = {0};
if (sd1e)
{
(s13ab = 68.0);
}
else
{
(s13ab = 560.0);
}
(s13aa = s13ab);
}
(s13a9 = s13aa);
}
(s13a8 = s13a9);
}
float sd20 = s13a8;
float s13ac = {0};
if (sd1b)
{
(s13ac = 150.0);
}
else
{
float s13ad = {0};
if (sd1c)
{
(s13ad = 45.0);
}
else
{
float s13ae = {0};
if (sd1d)
{
(s13ae = 655.0);
}
else
{
float s13af = {0};
if (sd1e)
{
(s13af = 70.0);
}
else
{
(s13af = 38.0);
}
(s13ae = s13af);
}
(s13ad = s13ae);
}
(s13ac = s13ad);
}
float sd21 = s13ac;
if (sd1d)
{
(sd10 *= 3.44700003);
}
float2 sd22 = vec2_ctor((sd04 * sd20), sd10);
float2 sd23 = max(float2(0.0799999982, 0.0799999982), (fwidth(sd22) * exp2(_uuScarto)));
float s13b0 = {0};
if (sd1f)
{
(s13b0 = 999.0);
}
else
{
(s13b0 = min(sd22.x, (sd20 - sd22.x)));
}
float sd24 = s13b0;
float sd25 = min(sd10, (sd21 - sd10));
float sd26 = min(sd24, sd25);
bool sd27 = (sd24 < sd25);
float3 s13b1 = {0, 0, 0};
if (sd1f)
{
float3 s13b2 = {0, 0, 0};
if ((sd0a > 0.5))
{
(s13b2 = sd06);
}
else
{
(s13b2 = sd09);
}
float s13b3 = {0};
if ((sd0a > 0.5))
{
(s13b3 = 0.300000012);
}
else
{
(s13b3 = 0.519999981);
}
(s13b1 = lerp(s13b2, float3(0.0199999996, 0.0219999999, 0.0270000007), s13b3));
}
else
{
float3 s13b4 = {0, 0, 0};
if (sd1e)
{
(s13b4 = (lerp(sd09, sd07, 0.5) * 0.819999993));
}
else
{
float3 s13b5 = {0, 0, 0};
if ((sd0a > 0.5))
{
(s13b5 = sd06);
}
else
{
float s13b6 = {0};
if (sd1b)
{
(s13b6 = 0.920000017);
}
else
{
(s13b6 = 1.0);
}
(s13b5 = (sd09 * s13b6));
}
(s13b4 = s13b5);
}
(s13b1 = s13b4);
}
(sd11 = s13b1);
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
float s13b7 = {0};
if (sd27)
{
(s13b7 = sd10);
}
else
{
(s13b7 = sd22.x);
}
float s13b8 = {0};
if (sd27)
{
(s13b8 = sd23.x);
}
else
{
(s13b8 = sd23.y);
}
float s13b9 = {0};
if (sd27)
{
(s13b9 = sd23.y);
}
else
{
(s13b9 = sd23.x);
}
float3 sd2f = f_puntoTuta(sd2e, s13b7, 3.5, s13b8, s13b9);
float s13ba = {0};
if (sd27)
{
(s13ba = sd23.x);
}
else
{
(s13ba = sd23.y);
}
float sd30 = s13ba;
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
float s13bb = {0};
if ((sd39 < 0.360000014))
{
(s13bb = sd39);
}
else
{
(s13bb = (0.360000014 + (0.400000006 * (1.0 - exp(((-(sd39 - 0.360000014)) / 0.400000006))))));
}
float sd3a = s13bb;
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
float f_caso(in float2 sed9);
;
float f_onde(in float2 sedc);
;
float4 f_cella_int(in int seb7);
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
float3 s13bc = {0, 0, 0};
if ((sd69 < 0.0299999993))
{
(s13bc = ((sd5c * 1.89999998) + 0.0120000001));
}
else
{
(s13bc = (sd5c * 0.699999988));
}
float3 sd6a = s13bc;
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
float s13bd = {0};
if ((f_caso(sd73) > 0.5))
{
(s13bd = 1.0);
}
else
{
(s13bd = -1.0);
}
float s13be = {0};
if ((f_caso(sd73) > 0.5))
{
(s13be = 0.0);
}
else
{
(s13be = 1.0);
}
float sd75 = step(((sd74.x * s13bd) + s13be), sd74.y);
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
bool s13bf = (abs(sd8d) < 0.0120000001);
if (s13bf)
{
(s13bf = (sd7b != 5));
}
if (s13bf)
{
float s13c0 = {0};
if ((sd7b == 1))
{
(s13c0 = sd81);
}
else
{
(s13c0 = (sd85 * sd84));
}
f_cuciCalzone(sd78, (sd8d * 1000.0), s13c0, sd7c, sd7d);
}
if ((sd86 > 1.5))
{
f_cuciCalzone(sd78, (((0.846000016 - (0.0299999993 * smoothstep(0.100000001, 0.0, sd80))) - sd81) * 1000.0), sd7f.x, sd7c, sd7d);
}
float sd8e = ((((abs((sd81 - 0.714999974)) * 0.550000012) + (max(0.0, (abs((sd7f.z + 0.00999999978)) - 0.0)) * 1.0)) - 0.0579999983) * 1000.0);
bool s13c1 = (sd80 < 0.061999999);
if (s13c1)
{
(s13c1 = (abs(sd8e) < 12.0));
}
if (s13c1)
{
f_cuciCalzone(sd78, sd8e, (sd7f.z + sd81), sd7c, sd7d);
}
{ for(int sd8f = {0}; (sd8f < 2); (sd8f++))
{
float s13c2 = {0};
if ((sd8f == 0))
{
(s13c2 = 1.0);
}
else
{
(s13c2 = -1.0);
}
float sd90 = s13c2;
float sd91 = ((1.62 - sd86) / 0.720000029);
bool s13c3 = (sd91 < 0.0);
if ((!s13c3))
{
(s13c3 = (sd91 > 1.0));
}
if (s13c3)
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
int s13c4 = {0};
if ((sd7f.x < 0.0))
{
(s13c4 = 195);
}
else
{
(s13c4 = 194);
}
float sd96 = smoothstep(0.25, 1.10000002, f_cella_int(s13c4).w);
int s13c5 = {0};
if ((sd7f.x < 0.0))
{
(s13c5 = 213);
}
else
{
(s13c5 = 212);
}
float sd97 = smoothstep(0.349999994, 1.45000005, f_cella_int(s13c5).w);
bool s13c6 = (sd7f.z < 0.0);
if (s13c6)
{
(s13c6 = (sd81 > 0.680000007));
}
if (s13c6)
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
float s1537 = (0.5 + (0.5 * sin(((atan_emu((sd80 - 0.0120000001), (sd81 - 0.689999998)) * 9.0) + (sd9a * 1.60000002)))));
float sd9f = ((((s1537 * s1537) * smoothstep(1.89999998, 2.5, sd86)) * smoothstep(0.159999996, 0.0500000007, length(vec2_ctor(sd80, (sd81 - 0.699999988))))) * sd97);
float sda0 = ((((sd9f * 0.699999988) + (sd9c * 0.800000012)) + sd9d) + (sd9e * 0.800000012));
float sda1 = (1.0 - smoothstep(4.0, 14.0, sd7c));
(scc1 += ((sda0 * 0.00209999993) * sd7d));
float s13c7 = {0};
if (((((sd9c + sd9d) + sd9e) + sd9f) > 0.0199999996))
{
(s13c7 = 1.0);
}
else
{
(s13c7 = 0.0);
}
(sd78 *= (1.0 + (((0.109999999 * sda0) - ((0.0549999997 * s13c7) * smoothstep(0.300000012, 0.0, sda0))) * sda1)));
float sda2 = (max((exp(((-dot(vec2_ctor((sd85 * sd84), (sd81 - 0.5)), vec2_ctor((sd85 * sd84), (sd81 - 0.5)))) / 0.00319999992)) * step(sd86, 1.39999998)), ((exp((((-(sd81 - 0.74000001)) * (sd81 - 0.74000001)) / 0.00359999994)) * sd8c) * 0.800000012)) * (0.400000006 + (0.600000024 * sd7e)));
(sd78 = lerp(sd78, ((sd78 * 1.17999995) + 0.00800000038), (sda2 * 0.550000012)));
(scbc = clamp((scbc - (0.0900000036 * sda2)), 0.550000012, 0.949999988));
}
void f_stampaNeve_int(inout float3 sda4, in float3 sda5, in float3 sda6, in float3 sda7, in int sda8, in bool sda9, in float sdaa, in float sdab, in float sdac, in float sdad, in float sdae, in float sdaf, in float sdb0, in float sdb1, in float sdb2)
{
float3 sdb3 = _uvRest;
float sdb4 = dot(sda4, float3(0.300000012, 0.550000012, 0.150000006));
float3 s13c8 = {0, 0, 0};
if ((sdb4 < 0.0399999991))
{
(s13c8 = ((sda4 * 1.89999998) + 0.0140000004));
}
else
{
(s13c8 = (sda4 * 0.660000026));
}
float3 sdb5 = s13c8;
float sdb6 = atan_emu(sdb3.x, (sdb3.z + 0.00999999978));
if ((sda8 == 0))
{
float2 s13c9 = {0, 0};
if (sda9)
{
(s13c9 = vec2_ctor((sdb3.z * 1.5), ((sdb3.y - abs(sdb3.x)) * 0.800000012)));
}
else
{
(s13c9 = vec2_ctor((sdb6 * 0.170000002), sdb3.y));
}
float2 sdb7 = (s13c9 * 11.0);
(sdb7 += (0.600000024 * vec2_ctor(f_onde((sdb7 * 0.600000024)), f_onde(((sdb7 * 0.600000024) + 5.0)))));
float2 sdb8 = floor(sdb7);
float2 sdb9 = frac(sdb7);
bool sdba = (f_caso(sdb8) > 0.5);
float s13ca = {0};
if (sdba)
{
(s13ca = step(sdb9.x, sdb9.y));
}
else
{
(s13ca = (2.0 + step((1.0 - sdb9.x), sdb9.y)));
}
float sdbb = f_caso((sdb8 + (s13ca * 17.0)));
(sda4 = lerp(sda4, sdb5, (step(0.449999988, sdbb) * 0.800000012)));
(sda4 = lerp(sda4, sda6, (step(0.860000014, sdbb) * 0.899999976)));
}
if ((sda8 == 1))
{
{ for(int sdbc = {0}; (sdbc < 3); (sdbc++))
{
float sdbd = ((sdaa + 0.075000003) + (0.0340000018 * float_ctor_int(sdbc)));
float3 s13cb = {0, 0, 0};
if ((sdbc == 1))
{
(s13cb = sda7);
}
else
{
(s13cb = sda6);
}
(sda4 = lerp(sda4, s13cb, smoothstep(sdb0, (-sdb0), (abs(sdbd) - 0.0125000002))));
}
}
}
bool s13cc = (sda8 == 2);
if (s13cc)
{
(s13cc = (!sda9));
}
if (s13cc)
{
float sdbe = ((abs((frac((sdb6 * 3.20000005)) - 0.5)) * 0.100000001) - 0.0250000004);
float sdbf = ((sdab - 0.075000003) + sdbe);
(sda4 = lerp(sda4, sda5, ((smoothstep(sdb0, (-sdb0), (abs(sdbf) - 0.0170000009)) * step(0.0, sdab)) * step(sdac, 0.0))));
(sda4 = lerp(sda4, sda7, ((smoothstep(sdb0, (-sdb0), (abs((sdbf + 0.0399999991)) - 0.00700000022)) * step(0.0, sdab)) * step(sdac, 0.0))));
}
bool s13cd = (sda8 == 3);
if (s13cd)
{
(s13cd = (!sda9));
}
if (s13cd)
{
float sdc0 = ((f_onde(vec2_ctor(((sdb3.z * 13.0) + (sdb3.x * 9.0)), (sdb3.y * 11.0))) * 0.699999988) + (f_onde(vec2_ctor((sdb3.z * 31.0), (sdb3.y * 27.0))) * 0.300000012));
float sdc1 = frac((sdc0 * 9.0));
float sdc2 = max((fwidth((sdc0 * 9.0)) * exp2(_uuScarto)), 0.0199999996);
(sda4 = lerp(sda4, lerp(sda4, sda7, 0.550000012), ((smoothstep((0.100000001 + sdc2), 0.100000001, min(sdc1, (1.0 - sdc1))) * smoothstep(0.0, sdb0, sdaf)) * (1.0 - smoothstep(0.300000012, 0.899999976, sdc2)))));
}
if ((sda8 == 5))
{
float s13ce = {0};
if (sda9)
{
(s13ce = (sdb3.y - abs(sdb3.x)));
}
else
{
(s13ce = (sdb3.y + (0.550000012 * abs(sdb3.x))));
}
float sdc3 = frac((s13ce * 15.0));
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
bool s13d0 = (sda8 == 6);
if (s13d0)
{
(s13d0 = (!sda9));
}
bool s13cf = s13d0;
if (s13cf)
{
(s13cf = (sdaa < -0.0500000007));
}
if (s13cf)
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
float s13d1 = {0};
if (sdd8)
{
(s13d1 = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s13d1 = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float sdd9 = s13d1;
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
bool s13d2 = (sdd0 == 2);
if ((!s13d2))
{
(s13d2 = (sdd0 == 5));
}
bool sde0 = s13d2;
float s13d3 = {0};
if (sde0)
{
(s13d3 = ((sddd - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s13d3 = ((_uvRest.y - 1.38300002) + (0.419999987 * sddd)));
}
float sde1 = s13d3;
if ((!sde0))
{
(sde1 += ((0.159999996 * smoothstep(-0.112000003, -0.0659999996, ((0.699999988 * (sddd - 0.209999993)) + (0.691999972 * (_uvRest.y - 1.42799997))))) * smoothstep(0.0350000001, 0.0850000009, sdde)));
}
float sde2 = (min(sde1, (0.136999995 - sdde)) * 1.45000005);
float s13d4 = {0};
if (sdd8)
{
(s13d4 = (0.870000005 - sdd9));
}
else
{
(s13d4 = (sdd9 - 0.0850000009));
}
float sde3 = s13d4;
float sde4 = max(0.000199999995, ((fwidth(sde2) * exp2(_uuScarto)) * 0.550000012));
float sde5 = smoothstep((-sde4), sde4, sde2);
float sde6 = (1.0 - smoothstep((-sde4), sde4, sde3));
float sde7 = min(abs(sde2), abs(sde3));
float3 sde8 = sdcd;
float sde9 = (smoothstep((-sde4), sde4, (sde2 + 0.0430000015)) - sde5);
if ((sdd0 >= 0))
{
float s13d5 = {0};
if (sdd8)
{
(s13d5 = sde2);
}
else
{
(s13d5 = ((sdd9 - 0.495000005) + (0.101999998 * sddc)));
}
float sdea = s13d5;
float s13d6 = {0};
if (sdd8)
{
(s13d6 = ((0.600000024 - sdd9) + (0.0659999996 * sdda)));
}
else
{
(s13d6 = ((sdd9 - 0.660000026) + (0.129999995 * sddc)));
}
float sdeb = s13d6;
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
float3 s13d7 = {0, 0, 0};
if (sdd8)
{
(s13d7 = sdcd);
}
else
{
(s13d7 = lerp(lerp(sdcd, sdce, sdec), lerp(sdcd, sdcf, ((1.0 - sdef) * ((1.0 - sde5) - sde9))), sded));
}
(sde8 = s13d7);
}
if ((sdd0 == 3))
{
float s13d8 = {0};
if (sdd8)
{
(s13d8 = sde5);
}
else
{
(s13d8 = max(sde5, sdef));
}
(sde8 = lerp(sdcd, sdce, s13d8));
}
if ((sdd0 == 4))
{
(sde8 = lerp(sdce, sdcd, sded));
}
if ((sdd0 == 5))
{
float3 s13d9 = {0, 0, 0};
if (sdd8)
{
(s13d9 = sdcd);
}
else
{
(s13d9 = lerp(lerp(sdce, sdcf, sdec), sdcd, sded));
}
(sde8 = s13d9);
}
if ((sdd0 == 6))
{
(sde8 = lerp(sdcd, sdcf, sde9));
}
if (sddf)
{
f_stampaNeve_int(sde8, sdcd, sdce, sdcf, sdd0, sdd8, sde2, sdea, sdeb, sddb, sdd9, sdee, sde4, sdd4, sdd3);
}
bool s13da = (!sdd8);
if (s13da)
{
bool s13dc = (sdd0 == 2);
if ((!s13dc))
{
(s13dc = (sdd0 == 4));
}
bool s13db = s13dc;
if ((!s13db))
{
(s13db = (sdd0 == 5));
}
(s13da = s13db);
}
if (s13da)
{
float s13dd = {0};
if ((sdd0 == 4))
{
(s13dd = abs(sdeb));
}
else
{
(s13dd = min(abs(sdea), abs(sdeb)));
}
(sde7 = min(sde7, s13dd));
}
bool s13de = (sdd0 == 1);
if ((!s13de))
{
(s13de = (sdd0 == 6));
}
if (s13de)
{
(sde7 = min(sde7, abs((sde2 + 0.0430000015))));
}
float3 s13df = {0, 0, 0};
bool s13e0 = sdd8;
if (s13e0)
{
bool s13e1 = (sdd0 == 1);
if ((!s13e1))
{
(s13e1 = (sdd0 == 3));
}
(s13e0 = s13e1);
}
if (s13e0)
{
(s13df = sdce);
}
else
{
(s13df = sdcd);
}
float3 sdf0 = s13df;
float3 s13e2 = {0, 0, 0};
bool s13e3 = (sdd0 == 4);
if (s13e3)
{
(s13e3 = (!sdd8));
}
if (s13e3)
{
(s13e2 = sdce);
}
else
{
float s13e4 = {0};
if (sdd8)
{
(s13e4 = 0.5);
}
else
{
(s13e4 = 0.550000012);
}
(s13e2 = (sdf0 * s13e4));
}
(sde8 = lerp(sde8, s13e2, sde6));
float s13e5 = {0};
if (sdd8)
{
(s13e5 = ((sdd9 - 0.564999998) + (0.108000003 * sdda)));
}
else
{
(s13e5 = (sdee - 0.0939999968));
}
float sdf1 = s13e5;
bool s13e6 = sddf;
if (s13e6)
{
(s13e6 = (sdd0 == 1));
}
if (s13e6)
{
(sdf1 = min(sdf1, ((-sde2) - 0.200000003)));
}
float sdf2 = (smoothstep((-sde4), sde4, sdf1) * (1.0 - sde6));
float sdf3 = (1.0 - smoothstep((0.0130000003 - sde4), (0.0130000003 + sde4), abs((sdf1 + 0.0250000004))));
float3 sdf4 = lerp((sde8 * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s13e7 = {0, 0, 0};
if ((sdd0 == 0))
{
(s13e7 = sdcd);
}
else
{
float3 s13e8 = {0, 0, 0};
if ((sdd0 == 3))
{
(s13e8 = sdce);
}
else
{
(s13e8 = sdcf);
}
(s13e7 = s13e8);
}
float3 sdf5 = s13e7;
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
float3 s13e9 = {0, 0, 0};
if ((sdd0 == 5))
{
(s13e9 = sdcf);
}
else
{
(s13e9 = sdcd);
}
(sde8 = lerp(sde8, lerp(s13e9, sdce, sde5), sdf6));
(sde7 = min(sde7, abs((sde2 + 0.0340000018))));
}
(sde7 = min(sde7, abs(sdf1)));
(sdcc = lerp(sde8, sdcc, sdd7));
}
float s13ea = {0};
if (sdd8)
{
(s13ea = 570.0);
}
else
{
(s13ea = 745.0);
}
float sdf7 = (sde7 * s13ea);
float s13eb = {0};
if (sdd8)
{
(s13eb = 840.0);
}
else
{
(s13eb = 1280.0);
}
float sdf8 = (_uvUvp.x * s13eb);
float sdf9 = (1.0 - smoothstep(0.850000024, 2.0999999, sdd3));
float sdfa = (1.0 - smoothstep(0.349999994, (2.79999995 + (sdd3 * 0.379999995)), sdf7));
float sdfb = min(abs((sdf7 - 3.0)), abs((sdf7 - 7.5)));
float sdfc = (1.0 - smoothstep(0.280000001, 1.29999995, sdfb));
float sdfd = ((sdfc * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((sdf8 / 3.5999999)) - 0.5))))) * sdf9);
float sdfe = ((1.0 - smoothstep(2.0, 11.0, sdd3)) * (1.0 - sdd7));
float s13ec = {0};
if (sdd8)
{
(s13ec = 0.0);
}
else
{
(s13ec = (smoothstep(0.720000029, 0.954999983, sddb) * (1.0 - smoothstep(0.639999986, 0.74000001, sdd9))));
}
float sdff = max(sde6, s13ec);
float se00 = ((sde6 * abs((frac((sdf8 / 3.79999995)) - 0.5))) * sdf9);
float se01 = ((((0.000339999999 * sdfd) - (0.000560000015 * sdfa)) - ((0.000220000002 * sdfc) * sdf9)) + (0.000390000001 * se00));
(scc1 += ((se01 * sdfe) * sdd4));
(scbe *= (1.0 - ((0.25999999 * sdfa) * sdfe)));
(sdcc *= ((1.0 - (0.0700000003 * sdff)) - (sdfe * (((0.25 * sdfa) + ((0.119999997 * sdfc) * sdf9)) + (0.25 * se00)))));
(sdcc = lerp(sdcc, min(float3(0.839999974, 0.839999974, 0.839999974), ((sdcc * 1.49000001) + 0.0460000001)), ((sdfd * 0.769999981) * sdfe)));
float s13ed = {0};
if (sdd1)
{
(s13ed = 0.785000026);
}
else
{
float s13ee = {0};
if (sdd2)
{
(s13ee = 0.833999991);
}
else
{
(s13ee = 0.875999987);
}
(s13ed = s13ee);
}
float se02 = s13ed;
float se03 = lerp(0.5, sdd5, (1.0 - smoothstep(0.649999976, 3.0, sdd3)));
float se04 = ((sdd6 - 0.5) * (1.0 - smoothstep(3.0, 11.0, sdd3)));
(scbc = clamp((((se02 + (0.0799999982 * sdff)) + (0.0759999976 * (se03 - 0.5))) - (0.0820000023 * se04)), 0.649999976, 0.949999988));
float s13ef = {0};
if (sdd1)
{
(s13ef = 0.159999996);
}
else
{
float s13f0 = {0};
if (sdd2)
{
(s13f0 = 0.219999999);
}
else
{
(s13f0 = 0.319999993);
}
(s13ef = s13f0);
}
(scbf = s13ef);
float s13f1 = {0};
if (sdd1)
{
(s13f1 = 0.790000021);
}
else
{
(s13f1 = 1.0);
}
(scbb = s13f1);
float s13f2 = {0};
if (sdd1)
{
(s13f2 = 0.135000005);
}
else
{
(s13f2 = 0.0820000023);
}
(sdcc *= (1.0 + (s13f2 * se04)));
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
bool s13f3 = (se1e.z > 0.0);
if (s13f3)
{
(s13f3 = (!se23));
}
bool se24 = s13f3;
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
bool s13f4 = (!se2e);
if (s13f4)
{
(s13f4 = (!se1d));
}
if (s13f4)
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
bool s13f5 = (!se23);
if (s13f5)
{
(s13f5 = (abs((se20 - 1.39199996)) < 0.0120000001));
}
if (s13f5)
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
bool s13f6 = se2e;
if (s13f6)
{
(s13f6 = (!se23));
}
if (s13f6)
{
float se38 = (se1f - max(0.0, ((se20 - 1.16499996) * 0.419999987)));
float se39 = (lerp(0.178000003, 0.128000006, smoothstep(1.22000003, 1.44000006, se20)) - se1f);
float s13f7 = {0};
if (se24)
{
(s13f7 = min((se38 + ((0.000500000024 * step(se20, 1.16499996)) * 40.0)), se39));
}
else
{
(s13f7 = se39);
}
float se3a = s13f7;
float se3b = smoothstep((-se21), se21, se3a);
if ((se20 < 1.16499996))
{
(se3a = se39);
(se3b = smoothstep((-se21), se21, se3a));
}
float se3c = (abs((frac(((se1f + se20) * 95.0)) - 0.5)) * 2.0);
float se3d = (1.0 - smoothstep(1.5, 4.0, se1b));
float s13f8 = {0};
if (se24)
{
(s13f8 = ((0.860000014 + (0.219999999 * lerp(0.5, se3c, se3d))) + (0.159999996 * f_onde((se1e.xy * 300.0)))));
}
else
{
(s13f8 = 0.720000029);
}
float3 se3e = (se19 * s13f8);
(se18 = lerp((se18 * (1.0 - ((0.280000001 * smoothstep(-0.00999999978, 0.0, se3a)) * (1.0 - se3b)))), se3e, se3b));
float s13f9 = {0};
if (se24)
{
(s13f9 = ((9.99999975e-05 * se3c) * se3b));
}
else
{
(s13f9 = 0.0);
}
(scc1 += (((0.00209999993 * se3b) + s13f9) * se1c));
float s13fa = {0};
if (se24)
{
(s13fa = 0.899999976);
}
else
{
(s13fa = 0.5);
}
(scbc = lerp(scbc, s13fa, se3b));
if ((se3b > 0.5))
{
if ((se3a < 0.0120000001))
{
f_cuciCalzone(se18, (se3a * 1000.0), se20, se1b, se1c);
}
if (se24)
{
bool s13fc = (se20 < 1.16499996);
if (s13fc)
{
(s13fc = (se1e.x > -0.00400000019));
}
bool s13fb = s13fc;
if (s13fb)
{
(s13fb = (se1e.x < 0.0120000001));
}
if (s13fb)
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
FLATTEN if ((se50.z > 0.0))
{
float se57 = max((se52 - 0.0719999969), (0.845000029 - se53));
bool s13fd = (abs(se57) < 0.0120000001);
if (s13fd)
{
(s13fd = (se53 < 0.964999974));
}
if (s13fd)
{
f_cuciCalzone(se4d, (se57 * -1000.0), (se53 + se50.x), se4e, se4f);
}
bool s13fe = (se57 < 0.0);
if (s13fe)
{
(s13fe = (se53 < 0.964999974));
}
if (s13fe)
{
(scc1 += (0.00120000006 * se4f));
}
{LOOP for(int se58 = {0}; (se58 < 2); (se58++))
{
float s13ff = {0};
if ((se58 == 0))
{
(s13ff = 0.948000014);
}
else
{
(s13ff = 0.861999989);
}
f_bottoncino(se4d, vec2_ctor((se52 - 0.0599999987), (se53 - s13ff)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se4f);
}
}
{ for(int se59 = {0}; (se59 < 2); (se59++))
{
float2 s1400 = {0, 0};
if ((se59 == 0))
{
(s1400 = vec2_ctor(se52, (se53 - 0.90200001)));
}
else
{
(s1400 = vec2_ctor((se52 - 0.108000003), (se53 - 0.800000012)));
}
float2 se5a = s1400;
float se5b = length(se5a);
float se5c = atan_emu(se5a.y, se5a.x);
float se5d = (se5b - (0.0209999997 * (0.519999981 + (0.479999989 * abs(cos((se5c * 3.0)))))));
float se5e = (smoothstep(se54, (-se54), se5d) * (0.720000029 + ((0.280000001 * step(0.5, frac((se5b * 420.0)))) * (1.0 - smoothstep(1.0, 3.0, se4e)))));
float2 se5f = vec2_ctor((abs(se5a.x) - 0.0379999988), ((se5a.y + (0.100000001 * abs(se5a.x))) - 0.00400000019));
float se60 = min((abs(se5f.y) - 0.00120000006), (length(vec2_ctor((mod_emu((se5f.x + 0.00600000005), 0.0120000001) - 0.00600000005), (abs(se5f.y) - 0.00549999997))) - 0.00319999992));
(se5e = max(se5e, (smoothstep(se54, (-se54), max(se60, (abs(se5f.x) - 0.0170000009))) * float_ctor((se59 == 0)))));
(se4d = lerp(se4d, se51, (se5e * 0.850000024)));
(se4d = lerp(se4d, float3(0.449999988, 0.280000001, 0.0399999991), smoothstep((0.00549999997 + se54), (0.00549999997 - se54), se5b)));
(scc1 += ((0.00079999998 * se5e) * se4f));
}
}
}
if ((se52 > 0.100000001))
{
float se61 = abs(se55);
bool s1401 = (se61 < 0.0120000001);
if (s1401)
{
(s1401 = (se53 > 0.560000002));
}
if (s1401)
{
f_cuciCalzone(se4d, (se55 * 1000.0), se53, se4e, se4f);
}
float se62 = ((se53 - 0.5) / 0.0130000003);
float se63 = ((step(0.0, se62) * step(se62, 6.0)) * step(se61, 0.0109999999));
float se64 = abs((((abs((frac(se62) - 0.5)) * 2.0) * 0.0109999999) - se61));
(se4d = lerp(se4d, (se51 * 1.10000002), (se63 * smoothstep((0.00139999995 + se54), (0.00139999995 - se54), se64))));
(scc1 += (((0.00079999998 * se63) * smoothstep(0.00200000009, 0.00079999998, se64)) * se4f));
}
float se65 = smoothstep(0.449999988, 0.800000012, f_onde(((se50.xy * 14.0) + (se50.z * 9.0))));
(scbc = clamp((scbc - (0.159999996 * se65)), 0.379999995, 0.949999988));
(se4d *= (0.930000007 + (0.159999996 * se65)));
}
float3 f_mimeticaGente(in float3 se67, in float3 se68)
{
float3 se69 = _uvRest;
float2 se6a = vec2_ctor(((atan_emu(se69.x, (se69.z + 0.00999999978)) * 0.170000002) + (se69.x * 0.5)), se69.y);
float se6b = (f_onde((se6a * 90.0)) * 0.100000001);
float se6c = (f_onde((se6a * float2(13.0, 19.0))) + se6b);
float se6d = (f_onde(((se6a * float2(17.0, 24.0)) + 31.0)) + se6b);
float se6e = (f_onde(((se6a * float2(24.0, 33.0)) + 73.0)) + se6b);
float3 se6f = se67;
(se6f = lerp(se6f, ((se67 * 1.75) + float3(0.0299999993, 0.0260000005, 0.00600000005)), smoothstep(0.620000005, 0.63499999, se6d)));
(se6f = lerp(se6f, float3(0.0599999987, 0.0419999994, 0.0260000005), smoothstep(0.660000026, 0.675000012, se6c)));
return lerp(se6f, (se68 * 0.449999988), smoothstep(0.75999999, 0.774999976, se6e));
}
void f_divisaGente_int(inout float3 se71, in int se72, in float se73, in float se74)
{
float3 se75 = _uvRest;
float3 se76 = {0.519999981, 0.550000012, 0.579999983};
float se77 = abs(se75.x);
float se78 = se75.y;
float se79 = max(0.00039999999, (se73 * 0.000600000028));
float se7a = ((((se77 - 0.209999993) * 0.694999993) - ((se78 - 1.42799997) * 0.703000009)) + (se75.z * 0.149000004));
float se7b = (1.0 - smoothstep(2.0, 6.0, se73));
bool se7c = (_uvUvp.y > 0.644999981);
if ((se72 == 0))
{
float se7d = max((abs((se7a - 0.335000008)) - 0.0520000011), (abs((se75.z + 0.0120000001)) - 0.075000003));
float se7e = max((abs(((se78 - 1.40499997) + (0.25 * (se77 - 0.100000001)))) - 0.0280000009), (abs((se77 - 0.104999997)) - 0.0500000007));
float s1402 = {0};
if (se7c)
{
(s1402 = (smoothstep(se79, (-se79), se7d) * step(se75.z, 0.0199999996)));
}
else
{
float s1403 = {0};
if ((se75.z > 0.0))
{
(s1403 = 0.0);
}
else
{
(s1403 = smoothstep(se79, (-se79), se7e));
}
(s1402 = s1403);
}
float se7f = s1402;
float s1404 = {0};
if (se7c)
{
(s1404 = se7a);
}
else
{
(s1404 = se78);
}
float se80 = s1404;
float se81 = (abs((frac((se80 * 72.0)) - 0.5)) * 2.0);
(se71 *= (1.0 - (((se7f * se7b) * 0.340000004) * smoothstep(0.720000029, 1.0, se81))));
(scc1 += (((se7f * 0.0013) * (1.0 - (se81 * se81))) * se74));
bool s1406 = se7c;
if (s1406)
{
(s1406 = (abs(se7d) < 0.00999999978));
}
bool s1405 = s1406;
if (s1405)
{
(s1405 = (se75.z < 0.0199999996));
}
if (s1405)
{
f_cuciCalzone(se71, ((-se7d) * 1000.0), se7a, se73, se74);
}
bool s1407 = (!se7c);
if (s1407)
{
(s1407 = (se75.z > 0.0));
}
if (s1407)
{
float se82 = max((abs(((se77 - 0.0460000001) - (0.300000012 * (se78 - 1.46200001)))) - 0.00949999969), (abs((se78 - 1.46200001)) - 0.0160000008));
float se83 = smoothstep(se79, (-se79), se82);
(se71 = lerp(se71, (se76 * (0.720000029 + ((0.400000006 * step(0.5, frac(((se78 + se77) * 420.0)))) * se7b))), se83));
(scbd = lerp(scbd, 0.5, se83));
(scbc = lerp(scbc, 0.349999994, se83));
(scc1 += ((0.00120000006 * se83) * se74));
float2 se84 = vec2_ctor((se75.x - 0.0879999995), (se78 - 1.31900001));
float se85 = max((abs(se84.x) - 0.0460000001), (abs(se84.y) - 0.00850000046));
float se86 = smoothstep(se79, (-se79), se85);
(se71 = lerp(se71, (se71 * 0.449999988), se86));
float se87 = (((step(0.300000012, frac((se84.x * 150.0))) * step(0.349999994, f_caso(vec2_ctor(floor((se84.x * 150.0)), 2.0)))) * step(abs(se84.y), 0.00419999985)) * step(abs(se84.x), 0.0359999985));
(se71 = lerp(se71, float3(0.660000026, 0.660000026, 0.660000026), (((se86 * se87) * 0.800000012) * se7b)));
if ((abs(se85) < 0.00600000005))
{
f_cuciCalzone(se71, ((-se85) * 1000.0), (se84.x + se84.y), se73, se74);
}
}
}
else
{
float se88 = abs((se78 - 0.335000008));
float se89 = smoothstep((0.0135000004 + se79), (0.0135000004 - se79), se88);
(se71 = lerp(se71, (se76 * (0.860000014 + ((0.219999999 * step(0.5, frac((((se77 + se75.z) + se78) * 260.0)))) * se7b))), se89));
(scbc = lerp(scbc, 0.360000014, se89));
(scbb *= (1.0 - se89));
if ((abs((se88 - 0.0135000004)) < 0.00800000038))
{
f_cuciCalzone(se71, ((0.0135000004 - se88) * 1000.0), (se75.x + se75.z), se73, se74);
}
}
}
float f_coperto(in float3 se8e, in float se8f)
{
float se90 = abs(se8e.x);
float se91 = (((se90 - 0.209999993) * 0.694999993) - ((se8e.y - 1.42799997) * 0.703000009));
float se92 = (((se90 - 0.209999993) * 0.703000009) + ((se8e.y - 1.42799997) * 0.694999993));
bool s1408 = (se91 > 0.0149999997);
if (s1408)
{
(s1408 = (se92 > -0.115000002));
}
bool se93 = s1408;
bool s1409 = se93;
if (s1409)
{
(s1409 = (se8e.x < 0.0));
}
if (s1409)
{
return (se91 - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, se8f))));
}
if (se93)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, se8f)) - se91) - 0.0199999996);
}
float se94 = atan_emu(se8e.x, (-se8e.z));
float se95 = max(0.100000001, length(se8e.xz));
float se96 = smoothstep(0.860000014, 1.0, se8f);
float se97 = ((se8e.y - 0.800000012) / 0.720000029);
float se98 = lerp(0.620000005, 0.0, smoothstep((se97 - 0.100000001), (se97 + 0.219999999), (se96 * 1.25)));
float se99 = (3.14159989 - se98);
if ((se94 < 0.0))
{
return ((se94 + lerp(1.35000002, se99, smoothstep(0.200000003, 0.419999987, se8f))) * se95);
}
return ((lerp(-0.400000006, se99, smoothstep(0.300000012, 0.839999974, se8f)) - se94) * se95);
}
void f_copreVia_int_int(in int se9b, in int se9c)
{
if ((_uvPortato > 0.5))
{
bool s140a = (_uvCopre.y < 0.999000013);
if (s140a)
{
(s140a = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s140a)
{
discard;
}
return;
}
bool s1412 = (_uvCopre.y > 0.00999999978);
if (s1412)
{
(s1412 = (_uvCopre.w > 0.5));
}
bool s1411 = s1412;
if (s1411)
{
(s1411 = (se9c != 8));
}
bool s1410 = s1411;
if (s1410)
{
(s1410 = (se9c != 20));
}
bool s140f = s1410;
if (s140f)
{
(s140f = (se9c != 6));
}
bool s140e = s140f;
if (s140e)
{
(s140e = (se9b != 3));
}
bool s140d = s140e;
if (s140d)
{
(s140d = (se9b != 12));
}
bool s140c = s140d;
if (s140c)
{
bool s1413 = (_uvChi.x > 24.5);
if (s1413)
{
(s1413 = (_uvChi.x < 44.5));
}
(s140c = (!s1413));
}
bool s140b = s140c;
if (s140b)
{
bool s1414 = (_uvChi.x > 44.5);
if (s1414)
{
(s1414 = (_uvChi.x < 49.5));
}
(s140b = (!s1414));
}
if (s140b)
{
float se9d = abs(_uvRest.x);
float se9e = (((se9d - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float se9f = (((se9d - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s1415 = (se9e > 0.0149999997);
if (s1415)
{
(s1415 = (se9f > -0.115000002));
}
bool sea0 = s1415;
bool s1417 = {0};
if (sea0)
{
(s1417 = (se9e < 0.460000008));
}
else
{
bool s1418 = (_uvRest.y > 0.899999976);
if (s1418)
{
bool s1419 = (_uvRest.y < 1.42499995);
if ((!s1419))
{
bool s141a = (se9d > 0.104999997);
if (s141a)
{
(s141a = (_uvRest.y < 1.52999997));
}
(s1419 = s141a);
}
(s1418 = s1419);
}
(s1417 = s1418);
}
bool s1416 = s1417;
if (s1416)
{
(s1416 = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s1416)
{
discard;
}
}
bool s141c = (_uvCopre.x > 0.75);
if (s141c)
{
bool s141d = (se9c == 20);
if ((!s141d))
{
bool s141e = (_uvChi.x > 34.5);
if (s141e)
{
(s141e = (_uvChi.x < 39.5));
}
(s141d = s141e);
}
(s141c = s141d);
}
bool s141b = s141c;
if (s141b)
{
(s141b = (_uvRest.y > 1.51999998));
}
if (s141b)
{
float2 sea1 = (_uvRest.yz - float2(1.53999996, 0.0160000008));
float sea2 = atan_emu(sea1.x, sea1.y);
float sea3 = pow(min(1.0, (abs(_uvRest.x) / (0.108000003 + (_uvCopre.z * 0.600000024)))), 1.61300004);
float sea4 = ((lerp(0.284000009, 0.128000006, smoothstep(1.5, 3.51999998, sea2)) + _uvCopre.z) * pow(max(0.0, (1.0 - (sea3 * sea3))), 0.289999992));
if ((sea2 < -0.600000024))
{
(sea2 += 6.28318024);
}
bool s141f = (sea2 > 1.25999999);
if (s141f)
{
(s141f = (length(sea1) > (sea4 - 0.00700000022)));
}
if (s141f)
{
discard;
}
}
bool s1423 = (_uvCopre.x > 0.819999993);
if (s1423)
{
(s1423 = (se9c == 20));
}
bool s1422 = s1423;
if (s1422)
{
(s1422 = (_uvChi.x < 9.5));
}
bool s1421 = s1422;
if (s1421)
{
(s1421 = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s1420 = s1421;
if (s1420)
{
(s1420 = (_uvRest.y > 1.39999998));
}
if (s1420)
{
discard;
}
}
float f_cas3(in float3 sea6)
{
(sea6 = frac((sea6 * float3(0.103100002, 0.103, 0.0973000005))));
(sea6 += dot(sea6, (sea6.yxz + 33.3300018)));
return frac(((sea6.x + sea6.y) * sea6.z));
}
float f_grumi(in float3 sea8)
{
float3 sea9 = floor(sea8);
float3 seaa = frac(sea8);
(seaa = ((seaa * seaa) * (3.0 - (2.0 * seaa))));
float2 seab = {0.0, 1.0};
return lerp(lerp(lerp(f_cas3(sea9), f_cas3((sea9 + seab.yxx)), seaa.x), lerp(f_cas3((sea9 + seab.xyx)), f_cas3((sea9 + seab.yyx)), seaa.x), seaa.y), lerp(lerp(f_cas3((sea9 + seab.xxy)), f_cas3((sea9 + seab.yxy)), seaa.x), lerp(f_cas3((sea9 + seab.xyy)), f_cas3((sea9 + seab.yyy)), seaa.x), seaa.y), seaa.z);
}
float f_fiocco(in float3 sead, in float seae)
{
float3 seaf = floor(sead);
float3 seb0 = (frac(sead) - 0.5);
float seb1 = f_cas3((seaf + 7.0));
float3 seb2 = ((vec3_ctor(f_cas3((seaf + 11.0)), f_cas3((seaf + 23.0)), f_cas3((seaf + 37.0))) - 0.5) * 0.5);
float s1424 = {0};
if ((seb1 < seae))
{
(s1424 = smoothstep((0.119999997 + ((0.25999999 * seb1) / max(seae, 0.00999999978))), 0.0599999987, length((seb0 - seb2))));
}
else
{
(s1424 = 0.0);
}
return s1424;
}
float4 f_tinta(in float seb4)
{
float4 seb5 = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + seb4) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(seb5.xyz = pow(seb5.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return seb5;
}
float4 f_cella_int(in int seb7)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(seb7, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 seb9)
{
float seba = (abs(seb9.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - seb9.y)) / 0.800000012)));
float sebb = ((seb9.y - (0.289999992 * seba)) + ((0.159999996 * seb9.z) * sign(seb9.x)));
float sebc = ((seb9.y - (0.439999998 * seba)) + (0.150000006 * seb9.z));
float sebd = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((sebb - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((sebb - 0.259000003))))));
float sebe = smoothstep(-0.0599999987, 0.0799999982, seba);
return (((smoothstep(0.140000001, 0.180000007, seb9.y) * sebd) + ((0.00219999999 * sebe) * (1.0 - smoothstep(0.0, 0.0820000023, abs((sebc - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * sebe))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((seb9.y + (0.430000007 * seba)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 sec0)
{
float sec1 = abs(sec0.x);
float s1425 = {0};
if ((sec0.x < 0.0))
{
(s1425 = -1.0);
}
else
{
(s1425 = 1.0);
}
float sec2 = s1425;
float sec3 = (f_storto((sec0 * 0.800000012)) + (0.349999994 * sec2));
float3 sec4 = (vec3_ctor(sec1, sec0.yz) - float3(0.209999993, 1.42799997, 0.0));
float sec5 = dot(sec4, float3(0.694999993, -0.703000009, 0.149000004));
float sec6 = smoothstep(0.165000007, 0.234999999, (sec1 - (max(0.0, (sec0.y - 1.39999998)) * 0.5)));
float s1426 = {0};
if ((sec0.z > 0.0))
{
(s1426 = 1.0);
}
else
{
(s1426 = -0.699999988);
}
float sec7 = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, sec0.y)) * smoothstep(1.24000001, 1.08000004, sec0.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, sec1)))) * f_cresta((((sec0.y + ((0.180000007 * sec1) * s1426)) / 0.0719999969) + (0.449999988 * sec3))));
float sec8 = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, sec5)) * smoothstep(0.5, 0.439999998, sec5)) * f_cresta((((sec5 + (0.0299999993 * sin((atan_emu(sec4.z, (sec4.x + sec4.y)) + sec2)))) / 0.0659999996) + (0.400000006 * sec3))));
return lerp(sec7, sec8, sec6);
}
float f_viva_int(in int seca, in float secb)
{
int s1427 = {0};
if ((_uvRest.x < 0.0))
{
(s1427 = 1);
}
else
{
(s1427 = 0);
}
int secc = s1427;
float3 secd = _uvRest;
if ((seca == 3))
{
float4 sece = f_cella_int((212 + secc));
float4 secf = f_cella_int((194 + secc));
float s1428 = {0};
bool s1429 = (_uvChi.x > 24.5);
if (s1429)
{
(s1429 = (_uvChi.x < 29.5));
}
if (s1429)
{
(s1428 = f_pGamba_float4(secd, vec4_ctor(secf.xyz, (secf.w * (1.0 - (0.850000024 * smoothstep(10.0, 14.0, length(_uvViewPosition)))))), secb));
}
else
{
(s1428 = 0.0);
}
return ((f_pSnodo(secd, secf.xyz, normalize((secf.xyz - sece.xyz)), f_cella_int((210 + secc)).xyz, secf.w, 0.0799999982, secb) + (f_pAnca_float4(secd, sece, secb) * smoothstep(0.860000014, 0.800000012, secd.y))) + s1428);
}
float4 sed0 = f_cella_int((196 + secc));
float4 sed1 = f_cella_int((192 + secc));
float sed2 = abs(secd.x);
float sed3 = {0.0};
if ((sed2 > 0.25))
{
(sed3 = (f_pSnodo(secd, sed1.xyz, normalize((sed1.xyz - sed0.xyz)), f_cella_int((208 + secc)).xyz, sed1.w, 0.0579999983, secb) * smoothstep(0.25, 0.289999992, sed2)));
}
if ((sed2 < 0.340000004))
{
(sed3 += ((f_pSpalla_float4(secd, sed0, secb) * smoothstep(0.340000004, 0.289999992, sed2)) + (f_pVita_float4(secd, f_cella_int(214), secb) * smoothstep(0.239999995, 0.200000003, sed2))));
}
return sed3;
}
float4 f_grezza(in float sed5)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((sed5 + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 sed7)
{
return pow(sed7.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 sed9)
{
float3 seda = frac((vec3_ctor(sed9.xyx) * 0.103100002));
(seda += dot(seda, (seda.yzx + 33.3300018)));
return frac(((seda.x + seda.y) * seda.z));
}
float f_onde(in float2 sedc)
{
float2 sedd = floor(sedc);
float2 sede = frac(sedc);
(sede = ((sede * sede) * (3.0 - (2.0 * sede))));
return lerp(lerp(f_caso(sedd), f_caso((sedd + float2(1.0, 0.0))), sede.x), lerp(f_caso((sedd + float2(0.0, 1.0))), f_caso((sedd + float2(1.0, 1.0))), sede.x), sede.y);
}
float f_norve(in float2 see0)
{
float2 see1 = floor((abs((frac(see0) - 0.5)) * 17.0));
float see2 = (see1.x + see1.y);
float see3 = (((step(see2, 7.5) * step(0.5, abs((see1.x - see1.y)))) * step(1.5, abs((see2 - 4.0)))) + step(see2, 0.5));
return clamp((see3 + (step(abs((see2 - 8.0)), 0.400000006) * step(see1.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int see5, in float2 see6, in float2 see7, in float see8)
{
float2 see9 = (((see6 - see7) / vec2_ctor(see8, (see8 * 0.125))) + 0.5);
float2 seea = vec2_ctor(((see9.x + float_ctor_int((see5 % 2))) * 0.5), (1.0 - (((float_ctor_int((see5 / 2)) + 1.0) - see9.y) / 16.0)));
float2 seeb = (float2(0.5, 0.0625) * (1.0 - _uuPassoStampa));
float2 seec = gl_texture2DGrad(_uscritte, seea, (ddx(see9) * seeb), (ddy(see9) * seeb)).xy;
float2 s142a = {0, 0};
bool s142d = (see9.x < 0.0);
if ((!s142d))
{
(s142d = (see9.x > 1.0));
}
bool s142c = s142d;
if ((!s142c))
{
(s142c = (see9.y < 0.0299999993));
}
bool s142b = s142c;
if ((!s142b))
{
(s142b = (see9.y > 0.970000029));
}
if (s142b)
{
(s142a = float2(0.0, 0.0));
}
else
{
(s142a = seec);
}
return s142a;
}
float3 f_fibraCapelli(in float seee, in float seef, in float sef0, in float sef1, in float sef2, in float sef3)
{
float sef4 = (sef0 * 2.39996004);
float sef5 = sin((sef4 + (seef * (5.30000019 + (3.9000001 * sef2)))));
float sef6 = (((seee * sef3) * (1.60000002 + (frac((sef0 * 0.617999971)) * 0.600000024))) + (sef5 * 0.340000004));
float sef7 = (fwidth(sef6) * exp2(_uuScarto));
float sef8 = (sef1 * (1.0 - smoothstep(0.180000007, 0.639999986, sef7)));
if ((sef8 < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float sef9 = (1.0 - smoothstep(0.064000003, 0.239999995, sef7));
float sefa = ((sef6 * 6.28318501) + sef4);
float sefb = sin(sefa);
float sefc = sin(((2.71000004 * sefa) + (seef * 2.5999999)));
float sefd = (((sefb * 0.209999993) + ((sef9 * 0.104999997) * sefc)) * sef8);
return vec3_ctor((1.0 + sefd), (sef8 * ((0.239999995 * cos(sefa)) + ((sef9 * 0.0900000036) * sefc))), (sef8 * ((0.270000011 * sef5) + (0.159999996 * sefb))));
}
float3 f_irideGente(in float3 seff, in float3 sf00, in float2 sf01, in float sf02, in float sf03)
{
float2 sf04 = (sf01 - float2(0.262699991, 0.932200015));
float sf05 = length(sf04);
float sf06 = dot(seff, float3(0.330000013, 0.330000013, 0.330000013));
float sf07 = (1.0 - smoothstep(1.70000005, 5.0, sf02));
float3 sf08 = (lerp(vec3_ctor(dot(sf00, float3(0.300000012, 0.550000012, 0.150000006))), sf00, 0.860000014) * ((sf06 * 3.0) + 0.0700000003));
float sf09 = max(length((fwidth(sf04) * exp2(_uuScarto))), 9.99999975e-05);
bool s142e = (sf07 > 0.00999999978);
if (s142e)
{
(s142e = (sf05 < 0.0219999999));
}
if (s142e)
{
float sf0a = (0.5 + (0.5 * clamp((sf04.y * 53.0), -1.0, 1.0)));
float sf0b = (1.0 - smoothstep(0.000449999992, 0.0027999999, sf09));
float sf0c = atan_emu(sf04.y, (sf04.x + 9.99999997e-07));
float sf0d = ((sf0c * 41.0) + (2.0 * sin(((11.0 * sf0c) + (sf05 * 360.0)))));
float sf0e = ((0.189999998 * sin(sf0d)) + (0.109999999 * sin(((65.0 * sf0c) + (sf05 * 437.0)))));
float sf0f = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sf05 - 0.0109999999) + (0.0013 * sin((sf0c * 14.0)))))));
(sf08 *= (1.0 + (sf07 * (((sf0a - 0.5) * 0.340000004) + (sf0b * (sf0e + (0.109999999 * sf0f)))))));
}
float sf10 = smoothstep(0.0219999999, 0.0599999987, abs(sf04.x));
float3 sf11 = (seff * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), sf10));
(seff = lerp(sf11, sf08, (1.0 - smoothstep(0.0175000001, 0.0205000006, sf05))));
(seff = lerp(seff, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sf05))));
(seff *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sf05) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sf05)))));
(seff *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, sf04.y)) * lerp(1.0, 0.720000029, sf10)));
return (seff * (1.0 - ((0.270000011 * sf07) * smoothstep(0.129999995, 0.5, sf03))));
}
void f_arcoGente(in float2 sf13, in float sf14, in float sf15, in float sf16, inout float sf17, inout float sf18, inout float sf19)
{
float2 sf1a = (vec2_ctor(abs((sf13.x - 0.5)), sf13.y) * 1024.0);
float sf1b = max((fwidth(sf1a.x) * exp2(_uuScarto)), (fwidth(sf1a.y) * exp2(_uuScarto)));
bool s1430 = (sf1a.y < 192.0);
if ((!s1430))
{
(s1430 = (sf1a.y > 338.0));
}
bool s142f = s1430;
if ((!s142f))
{
(s142f = (sf1a.x > 153.0));
}
if (s142f)
{
return;
}
float sf1c = ((1.0 - smoothstep(1.39999998, 4.30000019, sf16)) * (1.0 - smoothstep(1.20000005, 4.0, sf1b)));
if ((sf1c < 0.00100000005))
{
return;
}
float sf1d = (smoothstep(13.0, 38.0, sf1a.x) * (1.0 - smoothstep(95.0, 126.0, sf1a.x)));
float sf1e = (sf1a.x - 71.0);
float sf1f = ((sf1a.y - 253.0) - ((0.00600000005 * sf1e) * sf1e));
float sf20 = ((1.0 - smoothstep(2.0, 10.0, abs(sf1f))) * sf1d);
float sf21 = ((sf1a.y - 274.0) - ((0.00999999978 * sf1e) * sf1e));
float sf22 = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sf21))) * sf1d);
float sf23 = smoothstep(0.25, 4.0, abs(sf14));
float sf24 = (sf1a.x - 109.0);
float sf25 = (smoothstep(95.0, 114.0, sf1a.x) * (1.0 - smoothstep(119.0, 150.0, sf1a.x)));
float sf26 = (sf1a.y - 296.0);
float sf27 = (sf25 * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sf26 - (0.439999998 * sf24))), abs(((sf26 + (0.239999995 * sf24)) + 5.0))))));
float sf28 = ((((1.0 - smoothstep(1.0, 4.0, abs(((sf1a.x - 10.0) - ((sf1a.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sf1a.y)) * (1.0 - smoothstep(247.0, 266.0, sf1a.y))) * smoothstep(0.100000001, 2.0, (-sf14)));
float sf29 = (((0.550000012 * sf22) + (sf27 * ((0.360000014 * sf15) + (0.639999986 * sf23)))) + (sf28 * 0.819999993));
(sf17 += (sf1c * ((0.000319999992 * sf20) - (0.000239999994 * sf29))));
(sf18 += (sf1c * ((0.0759999976 * sf20) - (0.0340000018 * sf22))));
(sf19 *= (1.0 - ((0.0799999982 * sf1c) * sf29)));
}
float f_peli(in float2 sf2c, in float sf2d)
{
float2 sf2e = floor(sf2c);
float2 sf2f = frac(sf2c);
float sf30 = {0.0};
{ for(int sf31 = {-1}; (sf31 < 2); (sf31++))
{
{ for(int sf32 = {-1}; (sf32 < 1); (sf32++))
{
float2 sf33 = vec2_ctor(float_ctor_int(sf31), float_ctor_int(sf32));
float2 sf34 = (sf2e + sf33);
if ((f_caso((sf34 + 3.0)) > sf2d))
{
continue;
}
float2 sf35 = ((sf2f - sf33) - vec2_ctor(f_caso(sf34), (f_caso((sf34 + 17.0)) * 0.600000024)));
float sf36 = sf35.y;
bool s1431 = (sf36 < 0.0);
if ((!s1431))
{
(s1431 = ((sf36 > 1.10000002) + false));
}
if (s1431)
{
continue;
}
float sf37 = ((f_caso((sf34 + 31.0)) - 0.5) * 0.899999976);
(sf30 = (max(sf30, smoothstep((0.100000001 * (1.14999998 - sf36)), (0.0299999993 * (1.14999998 - sf36)), abs((sf35.x - ((sf37 * sf36) * sf36))))) + 0.0));
}
}
}
}
return sf30;
}
float f_segmento(in float2 sf39, in float2 sf3a, in float2 sf3b)
{
float2 sf3c = (sf39 - sf3a);
float2 sf3d = (sf3b - sf3a);
return length((sf3c - (sf3d * clamp((dot(sf3c, sf3d) / dot(sf3d, sf3d)), 0.0, 1.0))));
}
float3 f_grana(in float2 sf3f)
{
float2 sf40 = ((sf3f * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sf41 = ddx(sf3f);
float2 sf42 = ddy(sf3f);
float2 sf43 = abs(((frac(sf40) * 2.0) - 1.0));
float3 sf44 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf43.x)), (0.0199999996 + (0.129999995 * sf43.y)), 0.0), (sf41 * float2(1.44000006, 1.20000005)), (sf42 * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sf40 = ((sf3f * float2(2.0999999, 11.0)) + 0.370000005));
(sf43 = abs(((frac(sf40) * 2.0) - 1.0)));
float3 sf45 = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf43.x)), (0.0199999996 + (0.129999995 * sf43.y)), 1.0), (sf41 * float2(3.79999995, 2.9000001)), (sf42 * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sf44, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sf45, 0.550000012, 1.5), 0.419999987));
}
void f_stoffaBagno(inout float3 sf47, in float sf48)
{
float3 sf49 = _uvRest;
float sf4a = (_uvUvp.x * 0.0500000007);
float4 sf4c = f_grezza(50.0);
float3 sf4d = f_lin_float4(sf4c);
float3 sf4e = f_lin_float4(f_grezza(51.0));
bool s1432 = (sf49.y > 1.33500004);
if ((!s1432))
{
bool s1433 = (sf49.z < 0.0);
if (s1433)
{
(s1433 = (sf49.y > 1.26400006));
}
(s1432 = s1433);
}
bool sf4f = s1432;
if (sf4f)
{
(sf4a = min(sf4a, 0.00300000003));
}
float s1434 = {0};
if ((sf49.y < 1.10000002))
{
(s1434 = (atan_emu(sf49.x, sf49.z) * 0.150000006));
}
else
{
(s1434 = (atan_emu(sf49.x, sf49.z) * 0.135000005));
}
float sf50 = s1434;
float sf51 = (sf49.y + (0.00109999999 * sin(((sf49.x * 60.0) + 1.0))));
float sf52 = (max((fwidth(sf50) * exp2(_uuScarto)), (fwidth(sf51) * exp2(_uuScarto))) * 1000.0);
float sf53 = ((abs((frac((sf51 / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sf54 = max((fwidth(sf51) * exp2(_uuScarto)), 0.000199999995);
float s1435 = {0};
if (sf4f)
{
(s1435 = 0.0);
}
else
{
(s1435 = 1.0);
}
float sf55 = ((smoothstep((-sf54), sf54, sf53) * step(0.5, sf4c.w)) * s1435);
(sf47 = lerp(sf4d, sf4e, sf55));
float sf56 = (1.0 - smoothstep(0.349999994, 1.10000002, sf52));
float sf57 = ((sin(((sf50 * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sf58 = ((sin((((sf51 * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sf50 * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sf47 *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sf57)) + (0.0500000007 * sf58)), sf56));
(scc1 += (((sf57 * 9.99999975e-05) + (sf58 * 3.9999999e-05)) * sf56));
float sf59 = max((fwidth(sf4a) * exp2(_uuScarto)), 0.000119999997);
float s1436 = {0};
if (sf4f)
{
(s1436 = 0.0);
}
else
{
(s1436 = 1.0);
}
float sf5a = (smoothstep((0.00680000009 + sf59), (0.00680000009 - sf59), sf4a) * s1436);
(sf47 = lerp(sf47, (sf4d * 0.939999998), sf5a));
float s1437 = {0};
if (sf4f)
{
(s1437 = 0.0);
}
else
{
(s1437 = 1.0);
}
(scc1 += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sf4a)) * s1437));
float sf5b = (1.0 - smoothstep(0.000199999995, 0.000699999975, (fwidth(sf4a) * exp2(_uuScarto))));
float sf5c = (step(0.319999993, frac((((sf50 + sf51) * 1000.0) / 2.5999999))) * sf5b);
if ((!sf4f))
{
float sf5d = smoothstep(0.000380000012, 0.000180000003, abs((sf4a - 0.00520000001)));
float sf5e = smoothstep(0.000380000012, 0.000180000003, abs((sf4a - 0.00359999994)));
(sf47 = lerp(sf47, min(float3(1.0, 1.0, 1.0), ((sf4d * 1.25) + 0.0299999993)), ((max(sf5d, sf5e) * sf5c) * 0.800000012)));
(scc1 -= ((max(sf5d, sf5e) * 0.000159999996) * sf5b));
(sf47 *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sf4a - 0.00700000022))))));
}
float s1438 = {0};
if (sf4f)
{
(s1438 = 0.0);
}
else
{
(s1438 = 1.0);
}
float sf5f = (((f_onde(vec2_ctor((sf50 * 34.0), (sf51 * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sf4a)) * s1438);
(scc1 += (sf5f * 0.000699999975));
(sf47 *= (1.0 + (sf5f * 0.100000001)));
float4 sf60 = f_grezza(54.0);
(scbc = lerp(0.620000005, 0.400000006, sf60.x));
(sf47 *= (1.0 - (0.159999996 * sf60.x)));
(scbe = 1.0);
(scbb = 1.0);
(scbf = 0.119999997);
}
void f_pelleNuda(inout float3 sf62, in float sf63)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sf62, sf63);
return;
}
float4 sf64 = f_grezza(54.0);
bool sf65 = (sf64.w > 0.5);
float3 sf66 = _uvRest;
float sf67 = abs(sf66.x);
float sf68 = (1.0 - smoothstep(3.0, 7.0, sf63));
float s1439 = {0};
if ((sf66.x < 0.0))
{
(s1439 = -1.0);
}
else
{
(s1439 = 1.0);
}
float sf69 = s1439;
bool s143a = ((sf67 - (max(0.0, (sf66.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s143a)
{
(s143a = (sf66.y > 0.949999988));
}
bool sf6a = s143a;
float3 sf6b = (vec3_ctor(sf67, sf66.y, sf66.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sf6c = (vec3_ctor(sf67, sf66.y, sf66.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sf6d = {0.720000029, -0.693000019, 0.0219999999};
float3 sf6e = {0.633000016, -0.680000007, 0.370000005};
float sf6f = min(0.28580001, dot(sf6b, sf6d));
float sf70 = max(0.0, dot(sf6c, sf6e));
float3 sf71 = (sf6b - (sf6d * sf6f));
(sf6c -= (sf6e * sf70));
if ((dot(sf6c, sf6c) < dot(sf71, sf71)))
{
(sf71 = sf6c);
(sf6f = (0.28580001 + sf70));
}
float sf72 = atan_emu(dot(sf71, float3(0.711000025, 0.703000009, 0.0)), sf71.z);
float2 s143b = {0, 0};
if (sf6a)
{
(s143b = vec2_ctor((sf72 * 0.0450000018), sf6f));
}
else
{
float2 s143c = {0, 0};
if ((sf66.y < 0.800000012))
{
(s143c = vec2_ctor((atan_emu((sf67 - 0.100000001), sf66.z) * 0.0599999987), sf66.y));
}
else
{
(s143c = vec2_ctor((atan_emu(sf66.x, sf66.z) * 0.159999996), sf66.y));
}
(s143b = s143c);
}
float2 sf73 = s143b;
float s143d = {0};
if (sf6a)
{
(s143d = smoothstep(0.547999978, 0.469999999, sf6f));
}
else
{
(s143d = 1.0);
}
float s143e = {0};
bool s143f = (sf66.y > 1.39999998);
if (s143f)
{
(s143f = (!sf6a));
}
if (s143f)
{
(s143e = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sf66.z)) * 0.340000004)) - sf66.y)));
}
else
{
(s143e = 1.0);
}
float sf74 = (s143d * s143e);
float sf75 = f_onde(((sf66.xy * 21.0) + (sf66.z * 17.0)));
float sf76 = f_onde(((sf73 * 260.0) + 3.0));
float sf77 = (f_onde(((sf66.xy * 95.0) + (sf66.z * 60.0))) - 0.5);
(sf62 *= (1.0 + (sf77 * float3(0.0500000007, 0.109999999, 0.109999999))));
(sf62 *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sf75));
(sf62 *= (0.985000014 + (0.0299999993 * sf76)));
float sf78 = {0.0};
if (sf6a)
{
float s1538 = (((sf6f - 0.287999988) + (0.0199999996 * (sf75 - 0.5))) / 0.0260000005);
(sf78 = (((0.800000012 * exp((-(s1538 * s1538)))) * smoothstep(-0.200000003, -0.949999988, cos(sf72))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sf6f))));
}
else
{
if ((sf66.y < 0.800000012))
{
float s1539 = ((sf66.y - 0.5) / 0.0350000001);
(sf78 = (exp((-(s1539 * s1539))) * smoothstep(0.0, 0.0599999987, sf66.z)));
}
else
{
float s153a = ((sf66.y - 1.44000006) / 0.0350000001);
(sf78 = (((0.550000012 * exp((-(s153a * s153a)))) * smoothstep(0.0, 0.0500000007, sf66.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sf67)) * smoothstep(1.39999998, 1.46000004, sf66.y))));
}
}
(sf62 = lerp(sf62, (sf62 * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sf78 * sf74), 0.0, 1.0) * 0.550000012)));
{
float sf79 = (smoothstep(0.170000002, 0.25, (sf67 - (max(0.0, (sf66.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sf66.y));
float sf7a = lerp(sf66.x, (sf69 * (sf67 - 0.100000001)), smoothstep(0.879999995, 0.720000029, sf66.y));
float sf7b = smoothstep(0.349999994, 0.649999976, (abs(sf66.z) / ((abs(sf66.z) + (abs(sf7a) * 0.75)) + 9.99999975e-05)));
float sf7c = dot(sf71, float3(0.711000025, 0.703000009, 0.0));
float sf7d = smoothstep(0.349999994, 0.649999976, (abs(sf7c) / ((abs(sf7c) + abs(sf71.z)) + 9.99999975e-05)));
float3 sf7e = {1.0, 1.0, 1.0};
if ((sf79 < 0.995000005))
{
(sf7e = lerp(f_grana(vec2_ctor(((sf66.z * 1.01999998) + 3.0), sf66.y)), f_grana(vec2_ctor(sf66.x, sf66.y)), sf7b));
}
if ((sf79 > 0.00499999989))
{
(sf7e = lerp(sf7e, lerp(f_grana(vec2_ctor((sf7c + 1.70000005), sf6f)), f_grana(vec2_ctor((sf71.z + 0.600000024), sf6f)), sf7d), sf79));
}
{
float3 sf7f = cross(ddx(sf66), ddy(sf66));
float sf80 = (smoothstep(0.620000005, 0.860000014, (abs(sf7f.y) / max(length(sf7f), 9.99999972e-10))) * step(1.36000001, sf66.y));
if ((sf80 > 0.00999999978))
{
(sf7e = lerp(sf7e, f_grana(vec2_ctor((sf66.x + 5.0), sf66.z)), sf80));
}
}
(sf62 *= lerp(float3(1.0, 1.0, 1.0), sf7e, sf74));
}
float s1440 = {0};
if ((_uvCav > -5.0))
{
(s1440 = _uvCav);
}
else
{
(s1440 = 0.0);
}
float sf81 = (s1440 * sf74);
(scbe = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sf81))));
(sf62 = lerp(sf62, (sf62 * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sf81) * 0.5)));
(scbc = (0.560000002 + (0.0799999982 * sf75)));
bool s1442 = (!sf6a);
if (s1442)
{
(s1442 = (sf66.y > 0.949999988));
}
bool s1441 = s1442;
if (s1441)
{
(s1441 = (sf66.z > 0.0));
}
bool sf82 = s1441;
if (sf82)
{
float2 sf83 = vec2_ctor(sf66.x, (sf66.y - 1.06200004));
float sf84 = length((sf83 * float2(1.25, 0.800000012)));
float sf85 = (smoothstep(0.00850000046, 0.00200000009, length(((sf83 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, sf84));
(scc1 -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, sf84)));
(scc1 += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((sf84 - 0.0104999999)))) * step(1.06200004, sf66.y)));
(sf62 *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (sf85 * 0.800000012)));
(scbe *= (1.0 - (0.449999988 * sf85)));
}
bool s1443 = (sf82 && sf65);
if (s1443)
{
(s1443 = (sf64.y < 0.5));
}
if (s1443)
{
float sf86 = length(vec2_ctor((sf67 - 0.0979999974), (sf66.y - 1.29299998)));
float sf87 = (sf86 + (0.00159999996 * (f_onde((sf66.xy * 900.0)) - 0.5)));
(sf62 = lerp(sf62, (sf62 * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, sf87) * 0.800000012)));
(scc1 += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, sf86)));
}
if ((sf68 > 0.00999999978))
{
float2 sf88 = (sf73 * 1150.0);
float sf89 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(sf88.x) * exp2(_uuScarto)), (fwidth(sf88.y) * exp2(_uuScarto)))));
if ((sf89 > 0.00999999978))
{
float2 sf8a = floor(sf88);
float2 sf8b = ((frac(sf88) - 0.5) - ((vec2_ctor(f_caso(sf8a), f_caso((sf8a + 5.0))) - 0.5) * 0.600000024));
float sf8c = (smoothstep(0.360000014, 0.0500000007, length(sf8b)) * (0.300000012 + (0.699999988 * f_caso((sf8a + 11.0)))));
(scc1 -= ((sf8c * 4.99999987e-05) * sf89));
(sf62 *= (1.0 - ((0.100000001 * sf8c) * sf89)));
(scc1 += (((f_onde((sf73 * 1900.0)) - 0.5) * 5.99999985e-05) * sf89));
}
{
float2 sf8d = (sf73 * 62.0);
float2 sf8e = floor(sf8d);
float2 sf8f = ((frac(sf8d) - 0.5) - ((vec2_ctor(f_caso((sf8e + 2.0)), f_caso((sf8e + 8.0))) - 0.5) * 0.699999988));
float sf90 = (step(0.930000007, f_caso((sf8e + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(sf8f) * (1.20000005 + f_caso((sf8e + 4.0))))));
(sf62 = lerp(sf62, (sf62 * float3(0.419999987, 0.300000012, 0.25999999)), (((sf90 * sf68) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, ((fwidth(sf8d.x) * exp2(_uuScarto)) * 4.0))))));
float2 sf91 = (sf73 * 210.0);
float2 sf92 = floor(sf91);
float2 sf93 = ((frac(sf91) - 0.5) - ((vec2_ctor(f_caso((sf92 + 2.0)), f_caso((sf92 + 8.0))) - 0.5) * 0.600000024));
float s1444 = {0};
bool s1445 = sf6a;
if ((!s1445))
{
(s1445 = (sf66.y > 1.29999995));
}
if (s1445)
{
(s1444 = 1.0);
}
else
{
(s1444 = 0.200000003);
}
float sf94 = (((step(0.800000012, f_caso((sf92 + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(sf93))) * smoothstep(0.5, 0.75, f_onde(((sf66.xy * 13.0) + 4.0)))) * s1444);
(sf62 = lerp(sf62, (sf62 * float3(0.779999971, 0.600000024, 0.519999981)), ((sf94 * sf68) * 0.550000012)));
}
bool s1446 = sf65;
if (s1446)
{
(s1446 = (sf64.z > 0.0199999996));
}
if (s1446)
{
float sf95 = {0.0};
float2 sf96 = sf73;
if (sf6a)
{
(sf95 = ((smoothstep(0.239999995, 0.360000014, sf6f) * (0.550000012 + (0.449999988 * cos((sf72 - 0.800000012))))) * 0.800000012));
(sf96 = vec2_ctor((sf73.x + (sf73.y * 0.349999994)), sf73.y));
}
else
{
if ((sf66.y < 0.800000012))
{
(sf95 = (0.800000012 * smoothstep(0.800000012, 0.660000026, sf66.y)));
(sf96 = vec2_ctor(((sf73.x + (0.00999999978 * f_onde((sf66.xy * 38.0)))) + ((sf73.y * 0.219999999) * sf69)), ((-sf73.y) * 1.25)));
}
else
{
if ((sf66.z > 0.0))
{
float s153b = ((sf66.y - 1.32500005) / 0.0500000007);
(sf95 = (((exp((-(s153b * s153b))) * smoothstep(0.135000005, 0.0299999993, sf67)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sf67)) * smoothstep(1.24000001, 1.14999998, sf66.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sf67)) * smoothstep(1.05999994, 0.99000001, sf66.y))));
(sf96 = vec2_ctor(((sf73.x * 1.0) + ((sf69 * (sf66.y - 1.33000004)) * 0.5)), (-sf66.y)));
}
}
}
(sf95 *= sf64.z);
float2 sf97 = (sf96 * float2(560.0, 105.0));
float sf98 = (1.0 - smoothstep(0.219999999, 0.649999976, (fwidth(sf97.x) * exp2(_uuScarto))));
float sf99 = max(f_peli(sf97, (sf95 * 0.850000024)), f_peli(((sf97 * 1.23000002) + 40.0), (sf95 * 0.600000024)));
float3 sf9a = (f_tinta(5.0).xyz * 0.550000012);
float s1447 = {0};
if ((sf66.y < 0.800000012))
{
(s1447 = 0.400000006);
}
else
{
(s1447 = 0.519999981);
}
(sf62 = lerp(sf62, sf9a, (((sf99 * s1447) * sf98) * sf68)));
(sf62 = lerp(sf62, lerp(sf9a, sf62, 0.550000012), ((sf95 * 0.159999996) * smoothstep(1.39999998, 3.0, sf63))));
(scc1 += ((sf99 * 9.99999975e-05) * sf98));
(scbc += ((0.100000001 * sf99) * sf98));
}
}
bool s1449 = sf65;
if (s1449)
{
(s1449 = (sf64.y > 0.5));
}
bool s1448 = s1449;
if (s1448)
{
(s1448 = (!sf6a));
}
if (s1448)
{
float sf9b = {1.0};
float sf9c = smoothstep(-0.0299999993, 0.0299999993, sf66.z);
float2 sf9d = vec2_ctor(sf67, sf66.y);
if ((sf66.z > 0.0))
{
float sf9e = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sf67))) - sf66.y), (sf66.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sf67))) - (0.419999987 * max(0.0, (sf67 - 0.109999999)))))), -1.0);
(sf9b = lerp(max((1.22599995 - sf66.y), (sf66.y - 1.26199996)), sf9e, ((sf9c * 2.0) - 1.0)));
}
else
{
(sf9b = max((1.22599995 - sf66.y), (sf66.y - 1.26199996)));
}
bool s144a = (sf66.y > 1.25999999);
if (s144a)
{
(s144a = (_uvCav < -5.0));
}
if (s144a)
{
float2 s144b = {0, 0};
if ((sf66.z > 0.0))
{
(s144b = float2(0.0979999974, 1.32500005));
}
else
{
(s144b = float2(0.100000001, 1.26199996));
}
(sf9b = min(sf9b, (f_segmento(sf9d, s144b, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(sf9c = smoothstep(-0.075000003, 0.075000003, sf66.z));
float sf9f = max(((sf66.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sf67))), ((lerp(0.791000009, 0.799000025, sf9c) + (lerp(0.620000005, 0.720000029, sf9c) * max(0.0, (sf67 - 0.0299999993)))) - sf66.y));
(sf9b = min(sf9b, sf9f));
if ((_uvCav > -5.0))
{
(sf62 *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, sf9b))));
(sf9b += 0.00700000022);
}
float sfa0 = max((fwidth(sf9b) * exp2(_uuScarto)), 0.000250000012);
float sfa1 = smoothstep(sfa0, (-sfa0), sf9b);
float4 sfa2 = f_grezza(50.0);
float3 sfa3 = f_lin_float4(sfa2);
float3 sfa4 = f_lin_float4(f_grezza(51.0));
float3 sfa5 = lerp(sfa3, sfa4, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sf66.x + sf66.y) * 138.0)) * 0.5)) * step(0.5, sfa2.w)));
float sfa6 = (1.0 - smoothstep(0.300000012, 1.20000005, ((fwidth(sf73.x) * exp2(_uuScarto)) * 1000.0)));
float sfa7 = ((sin((sf73.x * 5200.0)) * 0.5) + 0.5);
(sfa5 *= (0.899999976 + ((0.100000001 * sfa7) * sfa6)));
float sfa8 = smoothstep(-0.00499999989, -0.00419999985, sf9b);
float sfa9 = (smoothstep(0.000600000028, 0.000199999995, abs((sf9b + 0.0046000001))) * step(0.300000012, frac(((sf73.x + sf73.y) * 330.0))));
(sfa5 = lerp(sfa5, (sfa3 * 0.860000014), sfa8));
(sfa5 *= (1.0 - ((0.300000012 * sfa9) * sfa6)));
(sf62 *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, sf9b)) * (1.0 - sfa1))));
(sf62 = lerp(sf62, sfa5, sfa1));
(scbc = lerp(scbc, 0.550000012, sfa1));
(scc1 = lerp(scc1, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, sf9b)) + (0.00039999999 * sfa8)) - ((0.000300000014 * sfa9) * sfa6)) + ((5.99999985e-05 * sfa7) * sfa6)), sfa1));
}
bool s144c = sf65;
if (s144c)
{
(s144c = (sf64.x > 0.0199999996));
}
if (s144c)
{
(scbc -= ((0.129999995 * sf64.x) * smoothstep(0.349999994, 0.75, f_onde(((sf66.xy * 34.0) + (sf66.z * 23.0))))));
float2 sfaa = (sf73 * float2(170.0, 140.0));
float2 sfab = floor(sfaa);
float2 sfac = ((frac(sfaa) - 0.5) - ((vec2_ctor(f_caso((sfab + 6.0)), f_caso((sfab + 9.0))) - 0.5) * 0.5));
float sfad = step(0.930000007, f_caso((sfab + 13.0)));
float sfae = length((sfac * float2(1.14999998, 0.850000024)));
float sfaf = (0.100000001 + (0.200000003 * f_caso((sfab + 27.0))));
float sfb0 = (((sfad * smoothstep(sfaf, (sfaf * 0.600000024), sfae)) * sf68) * (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(sfaa.x) * exp2(_uuScarto)))));
(scbc = lerp(scbc, 0.140000001, sfb0));
}
}
void f_elastico(inout float3 sfb2)
{
float sfb3 = _uvRest.y;
float sfb4 = atan_emu(_uvRest.x, _uvRest.z);
float sfb5 = max((fwidth(sfb3) * exp2(_uuScarto)), ((fwidth(sfb4) * exp2(_uuScarto)) * 0.150000006));
float sfb6 = (1.0 - smoothstep(0.000600000028, 0.00219999999, sfb5));
float sfb7 = smoothstep(0.952000022, 0.953499973, sfb3);
float sfb8 = ((sin(((sfb4 * 95.0) + (1.5 * sin((sfb4 * 23.0))))) * 0.5) + 0.5);
(sfb2 *= (1.0 - (((0.159999996 * sfb7) * sfb8) * sfb6)));
(scc1 += (((sfb7 * sfb8) * 0.000899999985) * sfb6));
float sfb9 = max(smoothstep(0.000699999975, 0.000300000014, abs((sfb3 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((sfb3 - 0.967999995))));
(sfb9 = (max(sfb9, smoothstep(0.000699999975, 0.000300000014, abs((sfb3 - 0.633000016)))) * step(0.349999994, frac((sfb4 * 62.0)))));
(sfb2 = lerp(sfb2, ((sfb2 * 1.70000005) + 0.0599999987), ((sfb9 * sfb6) * 0.600000024)));
(scc1 -= ((sfb9 * 0.000199999995) * sfb6));
(sfb2 *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((sfb3 - 0.951499999)))) * sfb6)));
if ((_uvRest.z > 0.0))
{
float sfba = _uvRest.x;
float sfbb = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((sfba * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((sfba * 260.0)))))));
(sfbb = min(sfbb, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(sfbb = min(sfbb, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float sfbc = max((fwidth(sfbb) * exp2(_uuScarto)), 0.000199999995);
float sfbd = smoothstep((0.00209999993 + sfbc), (0.00209999993 - sfbc), sfbb);
(sfb2 *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, sfbb)) * (1.0 - sfbd))));
(sfb2 = lerp(sfb2, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((sfb3 + sfba) * 2600.0))) * sfb6))), sfbd));
(scc1 = lerp(scc1, (0.00109999999 * sqrt(max(0.0, (1.0 - ((sfbb * sfbb) / 4.80000017e-06))))), sfbd));
}
}
float f_dirndl(inout float3 sfbf, in float3 sfc0, in float3 sfc1, in float sfc2)
{
float3 sfc3 = _uvRest;
float sfc4 = abs(sfc3.x);
float sfc5 = (abs(atan_emu(sfc3.x, (sfc3.z + 0.00499999989))) / 1.57079995);
float sfc6 = step(0.0, sfc3.z);
float sfc7 = sfc3.y;
float sfc8 = {0.0};
if ((sfc3.z < 0.0))
{
(sfc5 = (2.0 - sfc5));
}
float sfc9 = max((fwidth(sfc7) * exp2(_uuScarto)), max((fwidth(sfc4) * exp2(_uuScarto)), 0.000199999995));
float sfca = (1.0 - smoothstep(0.00039999999, 0.00159999996, sfc9));
float s153c = (sfc5 / 0.340000004);
float sfcb = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s153c * s153c))))));
float sfcc = (lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, sfc7)) + (0.200000003 * smoothstep(1.14999998, 1.10000002, sfc7)));
float s144d = {0};
if ((sfc7 > 1.01999998))
{
(s144d = max((sfc7 - sfcb), (sfc4 - sfcc)));
}
else
{
(s144d = -1.0);
}
float sfcd = s144d;
float sfce = smoothstep((-sfc9), sfc9, sfcd);
(sfbf = lerp(sfbf, sfc1, sfce));
float sfcf = smoothstep((0.00340000005 + sfc9), (0.00340000005 - sfc9), abs((sfcd + 0.00340000005)));
(sfbf = lerp(sfbf, (sfc0 * 0.920000017), sfcf));
(sfc8 += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((sfcd + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, sfcd)) * sfce)));
(sfbf *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, sfcd)) * sfce) * (1.0 - sfcf))));
float sfd0 = (smoothstep(0.00449999981, 0.0, abs((sfcd - 0.0120000001))) * sfce);
(sfc8 += ((((sfd0 * 0.00079999998) * (0.5 + (0.5 * sin((sfc3.x * 900.0))))) * sfca) * step(sfc4, (sfcc - 0.0120000001))));
float sfd1 = (((1.0 - sfce) * (1.0 - sfcf)) * step(1.03600001, sfc7));
if ((sfd1 > 0.0))
{
float sfd2 = (sfc4 - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, sfc7))));
(sfc8 -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(sfd2))) * sfd1));
(sfbf *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(sfd2))) * sfd1) * (0.400000006 + (0.600000024 * sfca)))));
bool s144e = (sfc6 > 0.5);
if (s144e)
{
(s144e = (sfc4 < 0.0500000007));
}
if (s144e)
{
float sfd3 = smoothstep((0.0205000006 + sfc9), (0.0205000006 - sfc9), sfc4);
(sfbf = lerp(sfbf, (sfbf * 0.620000005), (sfd3 * sfd1)));
float sfd4 = smoothstep((0.00240000011 + sfc9), (0.00240000011 - sfc9), abs((sfc4 - 0.0225000009)));
(sfbf = lerp(sfbf, (sfc0 * 0.920000017), (sfd4 * sfd1)));
(sfc8 += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((sfc4 - 0.0225000009)))) * sfd1));
float sfd5 = ((sfc7 - 1.05200005) / 0.0344999991);
float sfd7 = frac(sfd5);
float sfd8 = (step(0.0, sfd5) * step(sfd5, 6.0));
if ((sfd8 > 0.5))
{
float sfd9 = abs((sfc3.x - lerp(-0.0270000007, 0.0270000007, sfd7)));
float sfda = abs((sfc3.x - lerp(0.0270000007, -0.0270000007, sfd7)));
float sfdb = (min(sfd9, sfda) * 0.819999993);
float sfdc = (smoothstep((0.00170000002 + sfc9), (0.00170000002 - sfc9), sfdb) * step(sfc4, 0.0270000007));
float s144f = {0};
if ((sfd9 < sfda))
{
(s144f = sfc3.x);
}
else
{
(s144f = (-sfc3.x));
}
float sfdd = (0.800000012 + ((0.280000001 * sin(((sfc3.y + s144f) * 3400.0))) * sfca));
(sfbf *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, sfdb)) * (1.0 - sfdc)) * step(sfc4, 0.0280000009))));
(sfbf = lerp(sfbf, (((sfc0 * 1.25) * sfdd) + 0.0199999996), sfdc));
(sfc8 += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((sfdb * sfdb) / 2.90000003e-06))))) * sfdc));
}
float sfde = length(vec2_ctor((sfc4 - 0.0274999999), ((sfd7 - step(0.5, sfd7)) * 0.0344999991)));
float sfdf = (step(-0.300000012, sfd5) * step(sfd5, 6.30000019));
float sfe0 = (smoothstep((0.00359999994 + sfc9), (0.00359999994 - sfc9), sfde) * sfdf);
(sfbf = lerp(sfbf, float3(0.620000005, 0.579999983, 0.5), sfe0));
(sfbf = lerp(sfbf, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + sfc9), (0.00150000001 - sfc9), sfde) * sfdf)));
(sfc8 += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((sfde - 0.00260000001)))) * sfdf));
(scbc = lerp(scbc, 0.349999994, sfe0));
}
}
float sfe1 = (sfc5 - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - sfc7) / 0.504999995), 0.0, 1.0)));
float sfe2 = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - sfc7) / 0.529999971), 0.0, 1.0), 0.720000029)));
float sfe3 = max(((sfe1 * 1.57079995) * sfe2), (0.527999997 - sfc7));
float sfe4 = max((fwidth(sfe3) * exp2(_uuScarto)), 0.000300000014);
bool s1450 = (sfc6 > 0.5);
if (s1450)
{
(s1450 = (sfc7 < 1.00999999));
}
if (s1450)
{
float3 sfe5 = sfbf;
float sfe6 = (1.0 - smoothstep((-sfe4), sfe4, sfe3));
(sfbf = lerp((sfbf * (1.0 - (0.300000012 * (1.0 - smoothstep(0.0, 0.00999999978, sfe3))))), sfc0, sfe6));
(sfc8 += (0.00120000006 * (1.0 - smoothstep(-0.00150000001, 0.00150000001, sfe3))));
float sfe7 = (1.0 - smoothstep(0.000500000024, 0.00179999997, sfe4));
(sfbf *= (1.0 - ((0.219999999 * (1.0 - smoothstep(0.0, 0.00120000006, abs((sfe3 + 0.0109999999))))) * sfe7)));
(sfbf = lerp(sfbf, min(float3(1.0, 1.0, 1.0), ((sfbf * 1.5) + 0.0399999991)), ((((1.0 - smoothstep(0.00039999999, 0.000899999985, abs((sfe3 + 0.0092000002)))) * step(0.400000006, frac(((sfc3.x + sfc7) * 210.0)))) * sfe7) * 0.699999988)));
float sfe8 = ((sfe6 * (1.0 - smoothstep(0.00100000005, (0.00499999989 + sfe4), abs((sfe3 + 0.00499999989))))) * (1.0 - smoothstep(0.00499999989, 0.0120000001, sfe4)));
(sfbf *= (1.0 + (0.140000001 * sfe8)));
(sfc8 += (0.000549999997 * sfe8));
bool s1451 = (sfc7 > 0.540000021);
if (s1451)
{
(s1451 = (sfc7 < 0.620000005));
}
if (s1451)
{
float sfe9 = abs((sfc7 - 0.578000009));
float sfea = (1.0 - smoothstep(0.00120000006, 0.00449999981, sfc9));
float sfeb = (1.0 - smoothstep(0.00449999981, 0.0109999999, sfc9));
float sfec = ((sfe6 * smoothstep(0.0130000003, 0.0240000002, (-sfe3))) * sfeb);
float sfed = (sfec * (1.0 - smoothstep((0.0130000003 - sfc9), (0.0130000003 + sfc9), sfe9)));
float sfee = (1.0 - smoothstep(0.000449999992, (0.00115000003 + sfc9), abs((sfe9 - 0.0109999999))));
float sfef = (abs((frac(((sfc3.x / 0.0280000009) + 0.5)) - 0.5)) * 0.0280000009);
float sff0 = ((sfef * 0.639999986) + sfe9);
float sff1 = (1.0 - smoothstep(0.000479999988, (0.00135000004 + sfc9), abs((sff0 - 0.00760000013))));
float sff2 = (1.0 - smoothstep(0.00100000005, (0.00200000009 + sfc9), sff0));
float sff3 = ((sfed * sfea) * max(sfee, max(sff1, sff2)));
(sfbf *= (1.0 - (0.180000007 * sfed)));
(sfbf = lerp(sfbf, sfc1, (0.639999986 * sff3)));
float sff4 = (sfed * (1.0 - sfea));
float sff5 = (sff4 * (1.0 - smoothstep((0.00499999989 - sfc9), (0.00499999989 + sfc9), sfe9)));
(sfbf = lerp(sfbf, sfe5, (0.340000004 * sff4)));
(sfbf = lerp(sfbf, sfc1, (0.400000006 * sff5)));
(sfc8 += ((0.000319999992 * sfed) + (0.000479999988 * sff3)));
}
float sff6 = (smoothstep(0.944999993, 1.0, sfc7) * sfe6);
(sfc8 += ((sff6 * 0.00159999996) * sin(((sfc3.x * 420.0) + (2.0 * sin((sfc3.x * 90.0)))))));
(sfbf *= (1.0 - (((0.119999997 * sff6) * (0.5 + (0.5 * sin(((sfc3.x * 420.0) + (2.0 * sin((sfc3.x * 90.0)))))))) * sfca)));
}
float sff7 = (abs((sfc7 - 1.01800001)) - 0.0185000002);
float s1452 = {0};
if ((sfc4 < 0.200000003))
{
(s1452 = smoothstep(sfc9, (-sfc9), sff7));
}
else
{
(s1452 = 0.0);
}
float sff8 = s1452;
(sfbf *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, sff7)) * step(0.0, sff7)) * step(sfc4, 0.200000003))));
(sfbf = lerp(sfbf, (sfc0 * 0.899999976), sff8));
(sfc8 += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, sff7)) * step(sfc4, 0.200000003)));
(sfbf = lerp(sfbf, min(float3(1.0, 1.0, 1.0), ((sfc0 * 1.35000002) + 0.0299999993)), ((((sff8 * smoothstep(0.000899999985, 0.00039999999, abs((sff7 + 0.00350000011)))) * step(0.400000006, frac((atan_emu(sfc3.x, sfc3.z) * 32.0)))) * sfca) * 0.699999988)));
return (sfc8 * sfc2);
}
float f_cappuccio(inout float3 sffa, in float sffb, in bool sffc, in float sffd)
{
float sffe = ((_uvUvp.x - 0.200000003) / 0.519999981);
float sfff = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float s1000 = (sffe * 660.0);
float s1001 = (sfff * 275.0);
float s1002 = {0.0};
float s1003 = (abs((abs((sffe - 0.5)) - lerp(0.155000001, 0.100000001, sfff))) * 660.0);
float s1004 = step(0.419999987, frac((s1001 * 0.300000012)));
float s1005 = step(0.419999987, frac((s1000 * 0.300000012)));
float s1006 = max((fwidth(s1000) * exp2(_uuScarto)), (fwidth(s1001) * exp2(_uuScarto)));
float s1007 = (sffd * (1.0 - smoothstep(0.5, 1.60000002, s1006)));
float s1008 = exp((((-s1003) * s1003) / 1.60000002));
float s153d = ((s1003 - 3.20000005) / 2.4000001);
float s1009 = exp((-(s153d * s153d)));
float s100a = (smoothstep(0.75, 0.300000012, abs((s1003 - 4.19999981))) * s1004);
(s1002 += (((-0.00109999999 * s1008) + (0.000500000024 * s1009)) + ((0.000349999988 * s100a) * s1007)));
(sffa *= (1.0 - ((0.379999995 * s1008) * sffd)));
(sffa = lerp(sffa, ((sffa * 1.5) + 0.0199999996), ((s100a * s1007) * 0.75)));
float s100b = (s1001 - 21.0);
float s100c = exp((((-s100b) * s100b) / 1.5));
float s100d = (smoothstep(0.75, 0.300000012, abs((s100b - 3.0))) * s1005);
float s153e = ((s1001 - 9.0) / 5.0);
float s100e = exp((-(s153e * s153e)));
(s1002 += (((-0.000899999985 * s100c) + ((0.000899999985 * s100e) * (0.850000024 + (0.150000006 * sin(((s1000 * 0.550000012) + (3.0 * f_onde(vec2_ctor((s1000 * 0.0399999991), 3.0))))))))) + ((0.000349999988 * s100d) * s1007)));
(sffa *= (1.0 - ((0.340000004 * s100c) * sffd)));
(sffa = lerp(sffa, ((sffa * 1.5) + 0.0199999996), ((s100d * s1007) * 0.75)));
float s100f = (f_onde(vec2_ctor((s1001 * 0.0850000009), ((s1003 * 0.0199999996) + 7.0))) - 0.5);
float s1010 = (f_onde(vec2_ctor((s1000 * 0.0949999988), (s1001 * 0.0199999996))) - 0.5);
(s1002 += (((0.00159999996 * s100f) * exp(((-s1003) / 11.0))) + ((0.00139999995 * s1010) * exp(((-abs(s100b)) / 9.0)))));
if ((sffb > 0.5))
{
float2 s1011 = (vec2_ctor(s1000, s1001) * 0.550000012);
(sffa *= (1.0 - (((0.100000001 * s1007) * sin((s1011.x * 6.28299999))) * sin((s1011.y * 6.28299999)))));
float2 s1012 = (abs(vec2_ctor((s1000 - 330.0), (s1001 - 236.0))) - float2(15.0, 8.0));
float s1013 = smoothstep(0.600000024, -0.600000024, max(s1012.x, s1012.y));
(sffa = lerp(sffa, float3(0.0350000001, 0.0350000001, 0.0350000001), s1013));
(sffa = lerp(sffa, float3(0.550000012, 0.550000012, 0.550000012), ((((s1013 * s1007) * step(0.5, f_onde(vec2_ctor((s1000 * 0.899999976), (floor((s1001 * 0.280000001)) * 9.0))))) * step(abs((s1001 - 236.0)), 4.5)) * step(abs((s1000 - 330.0)), 11.0))));
}
return (s1002 * sffd);
}
float3 f_testaModello_float4(in float3 s1019, inout float4 s101a)
{
float s101b = step(0.899999976, s101a.y);
float s101c = step(0.449999988, s101a.w);
float s101d = step(0.100000001, (s101a.w - (0.5 * s101c)));
float s1453 = {0};
if ((s101b > 0.5))
{
(s1453 = 1.24000001);
}
else
{
(s1453 = (1.0 + (0.25 * s101a.y)));
}
float s101e = s1453;
(s101a.y = s101b);
(s101a.w = s101c);
(s1019.z -= (0.0299999993 * s101d));
(s1019.y = (1.54999995 + (((s1019.y + (0.0500000007 * s101b)) - 1.54999995) / s101e)));
(s1019.xz /= s101e);
(s1019.y = (1.65999997 + ((s1019.y - 1.65999997) / (1.0 - (0.0350000001 * s101a.x)))));
(s1019.x /= (1.0 - (0.0450000018 * s101a.x)));
return s1019;
}
float f_attaccatura(in float s1020, in float s1021)
{
if ((s1020 < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((s1020 * 0.100000001)))) + ((s1021 * 0.0299999993) * smoothstep(10.0, 34.0, s1020))) - ((0.0240000002 * smoothstep(32.0, 50.0, s1020)) * (1.0 - (s1021 * 0.5))));
}
if ((s1020 < 65.0))
{
return lerp((1.72809994 + (s1021 * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, s1020));
}
if ((s1020 < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, s1020));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, s1020));
}
float f_roughnessToMip(const float s1026)
{
float s1027 = clamp(s1026, 0.0, 1.0);
return ((5.0 * s1027) * (2.0 - s1027));
}
float3 f_getIBLIrradiance(const float3 s1029)
{
float3 s102a = f_transformNormalByInverseViewMatrix(s1029, _uviewMatrix);
float4 s102b = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s102a), 5.0);
return ((3.14159274 * s102b.xyz) * _uenvMapIntensity);
}
float3 f_getIBLRadiance(const float3 s102d, const float3 s102e, const float s102f)
{
float3 s1030 = reflect((-s102d), s102e);
(s1030 = normalize(lerp(s1030, s102e, f_pow4(s102f))));
(s1030 = f_transformDirectionByInverseViewMatrix(s1030, _uviewMatrix));
float4 s1031 = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s1030), f_roughnessToMip(s102f));
return (s1031.xyz * _uenvMapIntensity);
}
float3 f_cieloVerso(in float3 s1052)
{
float s1053 = (dot(s1052.xz, _uuSoleA) / max(length(s1052.xz), 9.99999975e-05));
float3 s1054 = gl_texture2DLod(_uuCieloT, vec2_ctor(((sqrt(max(0.0, (0.5 - (0.5 * s1053)))) * 0.96875) + 0.015625), ((sqrt(max(s1052.y, 0.0)) * 0.96875) + 0.015625)), 0.0).xyz;
float s1055 = smoothstep(0.0399999991, 0.550000012, s1052.y);
return (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(dot(s1054, float3(0.212599993, 0.715200007, 0.0722000003))), s1054, (1.0 + (0.620000005 * s1055)))) * (1.0 + (0.239999995 * s1055)));
}
float f_nubeSopra(in float2 s105c)
{
float2 s105d = ((s105c + _uuNubiDove.xy) * _uuNubiDove.w);
float s105e = gl_texture2DLod(_uuNubi, s105d, 1.5).x;
float s1454 = {0};
if ((_uuFine > 1.5))
{
(s1454 = gl_texture2DLod(_uuNubi, ((mul(transpose(float2x2(0.370000005, 0.930000007, -0.930000007, 0.370000005)), s105d) * 0.430000007) + 0.370000005), 1.0).y);
}
else
{
(s1454 = s105e);
}
return ((s105e * 0.680000007) + (s1454 * 0.319999993));
}
float3 f_aria_(in float3 s1060)
{
float s1061 = length(_uvFoschiaDir);
bool s1456 = (_uuPiani.x > 0.00999999978);
if (s1456)
{
(s1456 = (s1061 > _uuPiani.y));
}
bool s1455 = s1456;
if (s1455)
{
(s1455 = (s1061 < 240.0));
}
if (s1455)
{
(s1060 = lerp(s1060, (((_uuCubo[2] * 0.620000005) + (_uuRimbalzo * 0.379999995)) * 0.318300009), (((_uuPiani.x * _uuPiani.w) * (1.0 - exp(((_uuPiani.y - s1061) * _uuPiani.z)))) * (1.0 - smoothstep(90.0, 240.0, s1061)))));
}
if (((s1061 * ((_uuRay.z + _uuAria.x) + (_uuAria.y * 3.0))) < 0.00400000019))
{
return s1060;
}
float3 s1062 = (_uvFoschiaDir / max(s1061, 0.00100000005));
float s1063 = (_uvFoschiaDir.y / _uuAria.z);
float s1064 = exp(((-max((_ucameraPosition.y - _uuAria.w), (-_uuAria.z))) / _uuAria.z));
float s1457 = {0};
if ((abs(s1063) < 0.00100000005))
{
(s1457 = s1064);
}
else
{
(s1457 = ((s1064 * (1.0 - exp((-clamp(s1063, -30.0, 30.0))))) / s1063));
}
float s1065 = s1457;
float s1066 = (_uuAria.x + (_uuAria.y * min(s1065, 3.0)));
float3 s1067 = exp(((-s1061) * (_uuRay + s1066)));
float3 s1068 = f_cieloVerso(vec3_ctor(s1062.x, max(s1062.y, 0.0350000001), s1062.z));
(s1068 = lerp(s1068, (dot(s1068, float3(0.212599993, 0.715200007, 0.0722000003)) * float3(0.985000014, 1.0, 1.02499998)), min(0.850000024, (s1066 * 700.0))));
return ((s1060 * s1067) + (s1068 * (1.0 - s1067)));
}
float f_ombraGrande(in float3 s106a)
{
float s106b = {1.0};
float2 s106c = ((s106a.xz - _uuMontiDove.x) / _uuMontiDove.y);
bool s1458 = (_uuMontiDove.z > 0.0);
if (s1458)
{
(s1458 = (max(abs((s106c.x - 0.5)), abs((s106c.y - 0.5))) < 0.497999996));
}
if (s1458)
{
float s106d = (gl_texture2DLod(_uuMonti, s106c, 0.0).x - s106a.y);
(s106b -= (_uuMontiDove.z * smoothstep(_uuMontiDove.w, (_uuMontiDove.w * 4.19999981), s106d)));
}
if ((_uuNubiQ.z > 0.0))
{
float2 s106e = (s106a.xz + ((_uuSoleV.xz / max(_uuSoleV.y, 0.119999997)) * (_uuNubiDove.z - s106a.y)));
(s106b *= (1.0 - (_uuNubiQ.z * smoothstep(_uuNubiQ.x, _uuNubiQ.y, f_nubeSopra(s106e)))));
}
return s106b;
}
float3 f_luceCielo(in float3 s1070, in float s1071)
{
float3 s1072 = (s1070 * s1070);
float3 s1459 = {0, 0, 0};
if ((s1070.x > 0.0))
{
(s1459 = _uuCubo[0]);
}
else
{
(s1459 = _uuCubo[1]);
}
float3 s145a = {0, 0, 0};
if ((s1070.y > 0.0))
{
(s145a = _uuCubo[2]);
}
else
{
(s145a = _uuCubo[3]);
}
float3 s145b = {0, 0, 0};
if ((s1070.z > 0.0))
{
(s145b = _uuCubo[4]);
}
else
{
(s145b = _uuCubo[5]);
}
float3 s1073 = (((s1072.x * s1459) + (s1072.y * s145a)) + (s1072.z * s145b));
return (s1073 + ((_uuRimbalzo * (0.5 - (0.5 * s1070.y))) * (0.300000012 + (0.699999988 * s1071))));
}
float3 f_luceCase(in float3 s1075, in float3 s1076)
{
float3 s1077 = {0.0, 0.0, 0.0};
{ for(int s1078 = {0}; (s1078 < 4); (s1078++))
{
float3 s1079 = (_uuCase[int_ctor(clamp(float_ctor_int(s1078), 0.0, 3.0))].xyz - s1075);
float s107a = dot(s1079, s1079);
float s107b = max(_uuCase[int_ctor(clamp(float_ctor_int(s1078), 0.0, 3.0))].w, 0.00999999978);
float s107c = (s107a / (s107b * s107b));
(s1077 += (((float3(1.0, 0.600000024, 0.25999999) * (0.349999994 + (0.649999976 * max(0.0, (dot(s1076, s1079) / sqrt((s107a + 1.0))))))) * step(0.0199999996, _uuCase[int_ctor(clamp(float_ctor_int(s1078), 0.0, 3.0))].w)) / (1.0 + (s107c * (1.0 + (s107c * (0.400000006 + s107c)))))));
}
}
return s1077;
}
float3 f_luceLumi(in float3 s107e, in float3 s107f)
{
float3 s1080 = {0.0, 0.0, 0.0};
{ for(int s1081 = {0}; (s1081 < 8); (s1081++))
{
float4 s1082 = _uuLumi[int_ctor(clamp(float_ctor_int(s1081), 0.0, 7.0))];
if ((s1082.w <= 0.0))
{
break;
}
float3 s1083 = (s1082.xyz - s107e);
float s1084 = dot(s1083, s1083);
float s1085 = (s1084 / (s1082.w * s1082.w));
if ((s1085 > 30.0))
{
continue;
}
float4 s1086 = _uuLumiC[int_ctor(clamp(float_ctor_int(s1081), 0.0, 7.0))];
(s1083 /= sqrt((s1084 + 0.00400000019)));
float s1087 = (1.0 - (s1085 / 30.0));
(s1080 += (s1086.xyz * (((((0.100000001 + (0.899999976 * max(0.0, dot(s107f, s1083)))) * lerp(1.0, smoothstep(-0.0500000007, 0.449999988, s1083.y), s1086.w)) * s1087) * s1087) / (1.0 + (s1085 * (1.0 + (s1085 * 0.349999994)))))));
}
}
return s1080;
}
void f_insieme_(inout float3 s108a, inout float s108b, inout float s108c, inout float3 s108d)
{
float3 s108e = (_ucameraPosition + _uvFoschiaDir);
(s104c = f_ombraGrande(s108e));
if (((_uuMateria.x + _uuMateria.y) <= 0.0))
{
return;
}
float3 s108f = normalize(mul(s108d, transpose(mat3_ctor(_uviewMatrix))));
float s1090 = (1.0 - smoothstep(60.0, 140.0, _uvFogDepth));
if ((_uuMateria.x > 0.0))
{
float s1091 = _uuMateria.x;
float s1092 = max(s108a.x, max(s108a.y, s108a.z));
float s1093 = min(s108a.x, min(s108a.y, s108a.z));
float s1094 = ((s1092 - s1093) / max(s1092, 0.00100000005));
float s1095 = dot(s108a, float3(0.212599993, 0.715200007, 0.0722000003));
float3 s1096 = lerp(s108a, vec3_ctor(s1095), (0.0299999993 + ((0.109999999 * smoothstep(0.620000005, 1.0, s1094)) * smoothstep(0.0500000007, 0.400000006, s1092))));
(s1096 = ((min(s1096, float3(1.0, 1.0, 1.0)) * 0.860000014) + 0.0140000004));
bool s145c = (s1090 > 0.0);
if (s145c)
{
(s145c = (_uuFine > 0.5));
}
if (s145c)
{
float2 s145d = {0, 0};
if ((abs(s108f.y) > 0.699999988))
{
(s145d = s108e.xz);
}
else
{
float s145e = {0};
if ((abs(s108f.x) > abs(s108f.z)))
{
(s145e = s108e.z);
}
else
{
(s145e = s108e.x);
}
(s145d = vec2_ctor(s145e, s108e.y));
}
float2 s1097 = s145d;
float4 s1098 = f_texture2D(_uuPolvere, (s1097 * 0.370000005));
float4 s1099 = f_texture2D(_uuPolvere, ((s1097 * float2(1.89999998, 0.159999996)) + 0.310000002));
float s109a = (1.0 - smoothstep(0.300000012, 0.600000024, abs(s108f.y)));
(s1096 *= (1.0 + (s1090 * ((((s1098.x - 0.5) * 0.100000001) + ((s1098.z - 0.5) * 0.0700000003)) - ((s109a * smoothstep(0.560000002, 0.800000012, s1099.y)) * 0.0199999996)))));
(s108b = clamp((s108b + (((s1090 * (s1098.w - 0.5)) * 0.159999996) * step(0.119999997, s108b))), 0.0399999991, 1.0));
}
(s108a = lerp(s108a, s1096, s1091));
bool s145f = (s108c < 0.5);
if (s145f)
{
(s145f = (s108b > 0.119999997));
}
if (s145f)
{
(s108b = lerp(s108b, max(s108b, 0.340000004), s1091));
}
}
float s109b = {0.0};
float s109c = {0.0};
float s109d = {0.0};
float2 s109e = {0.0, 0.0};
bool s1461 = (_uuOrmeDove.w > 0.0);
if (s1461)
{
(s1461 = (s108f.y > 0.600000024));
}
bool s1460 = s1461;
if (s1460)
{
(s1460 = (max(abs((s108e.x - _uuOrmeDove.x)), abs((s108e.z - _uuOrmeDove.y))) < ((_uuOrmeDove.z * 0.5) - 0.5)));
}
if (s1460)
{
float2 s109f = (s108e.xz / _uuOrmeDove.z);
float4 s10a0 = gl_texture2DLod(_uuOrme, s109f, 0.0);
bool s1462 = ((s10a0.x + s10a0.z) > 0.00999999978);
if (s1462)
{
(s1462 = (abs((frac(((s10a0.y - (s108e.y / 16.0)) + 0.5)) - 0.5)) < 0.00899999961));
}
if (s1462)
{
float s10a1 = (0.0179999992 / _uuOrmeDove.z);
(s109c = s10a0.x);
(s109d = s10a0.z);
(s109e = (vec2_ctor(gl_texture2DLod(_uuOrme, (s109f + vec2_ctor(s10a1, 0.0)), 0.0).x, gl_texture2DLod(_uuOrme, (s109f + vec2_ctor(0.0, s10a1)), 0.0).x) - s10a0.x));
}
}
if ((s109c > 0.0))
{
(s108a *= (1.0 - (0.239999995 * s109c)));
(s108b *= (1.0 - (0.300000012 * s109c)));
(s108d = normalize(lerp(s108d, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s108f + (vec3_ctor(s109e.x, 0.0, s109e.y) * 1.60000002))), 0.0)).xyz, 0.800000012)));
}
float s10a2 = (_uuFresca.x * abs(_uuMateria.z));
float3 s10a3 = s108e;
bool s1463 = (s10a2 > 0.00400000019);
if (s1463)
{
(s1463 = (s108f.y > -0.349999994));
}
if (s1463)
{
float4 s10a4 = f_texture2D(_uuPolvere, ((s10a3.xz * 0.829999983) + (s10a3.y * float2(0.639999986, -0.610000014))));
float4 s10a5 = f_texture2D(_uuPolvere, ((s10a3.xz * 4.69999981) + (s10a3.y * float2(3.70000005, -3.5))));
float s10a6 = ((((s108f.y + ((0.300000012 * max(0.0, dot(s108f.xz, float2(-0.800000012, 0.600000024)))) * (1.0 - max(0.0, s108f.y)))) + ((s10a4.y - 0.5) * 0.340000004)) + ((s10a5.x - 0.5) * 0.300000012)) + ((s10a5.z - 0.5) * 0.159999996));
float s10a7 = lerp(1.24000001, 0.439999998, sqrt(s10a2));
float s10a8 = {0.0700000003};
if ((_uuSpoglie[0].w > 0.0))
{
float s10a9 = {0.0};
{ for(int s10aa = {0}; (s10aa < 6); (s10aa++))
{
if ((_uuSpoglie[int_ctor(clamp(float_ctor_int(s10aa), 0.0, 5.0))].w > 0.0))
{
(s10a9 = max(s10a9, (((1.0 - smoothstep(0.600000024, 1.0, (((length((s108e.xz - _uuSpoglie[int_ctor(clamp(float_ctor_int(s10aa), 0.0, 5.0))].xz)) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s10aa), 0.0, 5.0))].w) + ((s10a4.z - 0.5) * 0.5)) + ((s10a5.y - 0.5) * 0.25)))) * smoothstep(0.100000001, 0.219999999, (s108e.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s10aa), 0.0, 5.0))].y))) * (1.0 - smoothstep(2.0, 2.79999995, ((s108e.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s10aa), 0.0, 5.0))].y) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s10aa), 0.0, 5.0))].w))))));
}
}
}
(s10a7 += (s10a9 * 0.850000024));
}
float s10ab = smoothstep((s10a7 - s10a8), (s10a7 + s10a8), s10a6);
bool s1464 = (s10ab > 0.0);
if (s1464)
{
(s1464 = (_uuSuoloDove.w != 0.0));
}
if (s1464)
{
float2 s10ac = ((s108e.xz - _uuSuoloDove.xy) / abs(_uuSuoloDove.w));
if ((max(abs(s10ac.x), abs(s10ac.y)) < 0.49000001))
{
float4 s10ad = gl_texture2DLod(_uuSuolo, vec2_ctor(((s10ac.x * 0.5) + 0.75), (s10ac.y + 0.5)), 0.0);
(s10ab *= (1.0 - (s10ad.w * smoothstep(0.349999994, 0.899999976, ((s10ad.x + _uuSuoloDove.z) - s108e.y)))));
}
}
if ((s109c > 0.0))
{
(s10ab *= (1.0 - (smoothstep(0.180000007, 0.620000005, (s109c + ((s10a5.y - 0.5) * 0.349999994))) * (0.980000019 - ((0.159999996 * s10a2) * s10a5.w)))));
}
if ((_uuMateria.z < 0.0))
{
(s1088 = s10ab);
return;
}
(s108a = lerp(s108a, (float3(0.800000012, 0.829999983, 0.879999995) * (0.930000007 + (0.140000001 * s10a5.y))), (s10ab * 0.970000029)));
(s1088 = (-s10ab));
(s109b = s10ab);
(s108b = lerp(s108b, 0.930000007, s10ab));
(s108c *= (1.0 - s10ab));
(s108d = normalize(lerp(s108d, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s108f + vec3_ctor(((s10a5.x - 0.5) + (s109e.x * 2.20000005)), 0.899999976, ((s10a5.z - 0.5) + (s109e.y * 2.20000005))))), 0.0)).xyz, (s10ab * 0.550000012))));
}
bool s1465 = (s109d > 0.00999999978);
if (s1465)
{
(s1465 = (_uuMateria.z >= 0.0));
}
if (s1465)
{
float4 s10ae = f_texture2D(_uuPolvere, (s108e.xz * 5.30000019));
float s10af = (smoothstep(0.300000012, 0.600000024, (s109d + ((s10ae.y - 0.5) * 0.699999988))) * 0.899999976);
(s108a = lerp((s108a * (1.0 - (0.200000003 * s109d))), float3(0.779999971, 0.810000002, 0.860000014), s10af));
(s108b = lerp(s108b, 0.899999976, s10af));
}
bool s1466 = (_uuMateria.y > 0.0);
if (s1466)
{
(s1466 = (_uuSuoloDove.w > 0.0));
}
if (s1466)
{
float2 s10b0 = ((s108e.xz - _uuSuoloDove.xy) / _uuSuoloDove.w);
float s10b1 = (1.0 - smoothstep(0.419999987, 0.49000001, max(abs(s10b0.x), abs(s10b0.y))));
if ((s10b1 > 0.0))
{
float4 s10b2 = gl_texture2DLod(_uuSuolo, vec2_ctor(((s10b0.x * 0.5) + 0.25), (s10b0.y + 0.5)), 0.0);
float s10b3 = ((s108e.y - _uuSuoloDove.z) - s10b2.x);
bool s1467 = (s10b3 < 2.20000005);
if (s1467)
{
(s1467 = (s10b3 > -3.0));
}
if (s1467)
{
float3 s10b4 = normalize(vec3_ctor(s10b2.y, 1.0, s10b2.z));
float s10b5 = smoothstep(0.699999988, 0.899999976, abs(s108f.y));
float2 s1468 = {0, 0};
if ((s10b5 > 0.5))
{
(s1468 = (s108e.xz * 0.600000024));
}
else
{
(s1468 = vec2_ctor((s108e.x + s108e.z), ((s108e.y * 1.70000005) + (s108e.x * 0.400000006))));
}
float2 s10b6 = s1468;
float4 s10b7 = f_texture2D(_uuPolvere, (s10b6 * 0.430000007));
float4 s10b8 = f_texture2D(_uuPolvere, (s10b6 * 2.70000005));
float s10b9 = max(0.0, dot(s108f.xz, float2(-0.800000012, 0.600000024)));
float s10ba = ((((0.0350000001 + ((0.150000006 * s10b7.x) * s10b7.x)) + ((0.200000003 * s10b9) * s10b7.z)) * (1.0 + (0.600000024 * (s10b8.y - 0.5)))) * (1.0 - (0.720000029 * s10b5)));
float s10bb = ((((1.0 - s109c) * s10b1) * _uuMateria.y) * (1.0 - smoothstep((s10ba * lerp(0.300000012, 0.720000029, s10b5)), (s10ba * lerp(1.25, 1.12, s10b5)), (s10b3 + ((s10b8.x - 0.5) * lerp(0.100000001, 0.0599999987, s10b5))))));
float s10bc = (((((s10b1 * _uuMateria.y) * (1.0 - s10b5)) * smoothstep(0.660000026, 0.800000012, (s10b8.z + (0.119999997 * s10b9)))) * (1.0 - smoothstep(s10ba, (s10ba + 0.200000003), s10b3))) * 0.600000024);
float s10bd = (((s10b1 * _uuMateria.y) * (1.0 - smoothstep(s10ba, ((s10ba + 0.300000012) + (0.300000012 * s10b7.y)), s10b3))) * 0.219999999);
(s104b = (1.0 - (((s10b1 * 0.419999987) * exp(((-max(s10b3, 0.0)) / 0.319999993))) * (1.0 - (0.5 * max(0.0, s108f.y))))));
float s10be = ((smoothstep(0.400000006, 0.550000012, min(s108a.x, min(s108a.y, s108a.z))) * smoothstep(0.660000026, 0.839999974, (s108a.x / max(s108a.z, 0.00999999978)))) * (1.0 - smoothstep(0.985000014, 1.0, (s108a.x / max(s108a.z, 0.00999999978)))));
(s10bb = (max(s10bb, s10bc) * (1.0 - s10be)));
(s10bd *= (1.0 - s10be));
(s108a *= (1.0 - s10bd));
(s108a = lerp(s108a, lerp(float3(0.800000012, 0.810000002, 0.829999983), float3(0.800000012, 0.829999983, 0.879999995), s10b5), s10bb));
(s108b = lerp(s108b, 0.920000017, s10bb));
(s108c *= (1.0 - s10bb));
float s10bf = ((smoothstep(0.5, 0.660000026, min(s108a.x, min(s108a.y, s108a.z))) * smoothstep(0.119999997, 0.300000012, ((s108a.x / max(s108a.z, 0.00999999978)) - 0.620000005))) * smoothstep(-0.100000001, 0.400000006, s108f.y));
float s10c0 = max((s10bb * (0.349999994 + (0.5 * (1.0 - smoothstep(0.0, 0.100000001, s10b3))))), ((s10b1 * _uuMateria.y) * max((s10bf * (1.0 - smoothstep(0.0299999993, 0.550000012, s10b3))), ((s10be * 0.949999988) * (1.0 - smoothstep(0.0, 0.419999987, s10b3))))));
(s108d = normalize(lerp(s108d, mul(transpose(_uviewMatrix), vec4_ctor(s10b4, 0.0)).xyz, s10c0)));
(s108a = lerp(s108a, float3(0.762000024, 0.787999988, 0.833999991), max(0.0, (s10c0 - s10bb))));
(s104b = lerp(s104b, lerp(0.800000012, 1.0, s10b5), max(s10c0, (s109b * step(0.300000012, s108f.y)))));
}
}
}
}
float3 f_getAmbientLightIrradiance(const float3 s10c5)
{
float3 s10c6 = s10c5;
return s10c6;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 s10d3, inout _sIncidentLight_0 s10d4)
{
(s10d4._ucolor = s10d3._ucolor);
(s10d4._udirection = s10d3._udirection);
(s10d4._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 s10d8, const float3 s10d9)
{
float s10da = dot(s10d9, s10d8._udirection);
float s10db = ((0.5 * s10da) + 0.5);
float3 s10dc = lerp(s10d8._ugroundColor, s10d8._uskyColor, s10db);
return s10dc;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 s10de, const float3 s10df, const float s10e0)
{
float s10e1 = f_pow2(s10e0);
float s10e2 = ((2.0 * s10e1) / (1.0 + s10e1));
float s10e3 = dot(s10df, s10de._udirection);
float s10e4 = (0.5 * length(vec2_ctor(ddx(s10e3), ddy(s10e3))));
float s10e5 = (f_pow2(s10e2) * (1.0 - f_pow2(s10e3)));
float s10e6 = sqrt((f_pow2((s10e3 + s10e4)) + s10e5));
float s10e7 = sqrt((f_pow2((s10e3 - s10e4)) + s10e5));
float s10e8 = clamp(((s10e3 / max((s10e6 + s10e7), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(s10de._ugroundColor, s10de._uskyColor, s10e8) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 s10ea, const float3 s10eb, const float s10ec)
{
float3 s10ed = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 s10ee = normalize(lerp(s10ea, s10eb, f_pow4(s10ec)));
(s10ed += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], s10ee, s10ec));
return s10ed;
}
float f_V_GGX_SmithCorrelated(const float s10fe, const float s10ff, const float s1100)
{
float s1101 = f_pow2(s10fe);
float s1102 = (s10ff * sqrt((s1101 + ((1.0 - s1101) * f_pow2(s1100)))));
float s1103 = (s1100 * sqrt((s1101 + ((1.0 - s1101) * f_pow2(s10ff)))));
return (0.5 / max((s1102 + s1103), 9.99999997e-07));
}
float f_D_GGX(const float s1105, const float s1106)
{
float s1107 = f_pow2(s1105);
float s1108 = ((f_pow2(s1106) * (s1107 - 1.0)) + 1.0);
return ((0.318309873 * s1107) / f_pow2(s1108));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 s110a, const float3 s110b, const float3 s110c, const _sPhysicalMaterial_0 s110d)
{
float3 s110e = s110d._uspecularColorBlended;
float s110f = s110d._uspecularF90;
float s1110 = max(s110d._uroughness, 0.0450000018);
float s1111 = f_pow2(s1110);
float3 s1112 = normalize((s110a + s110b));
float s1113 = clamp(dot(s110c, s110a), 0.0, 1.0);
float s1114 = clamp(dot(s110c, s110b), 0.0, 1.0);
float s1115 = clamp(dot(s110c, s1112), 0.0, 1.0);
float s1116 = clamp(dot(s110b, s1112), 0.0, 1.0);
float3 s1117 = f_F_Schlick(s110e, s110f, s1116);
float s1118 = f_V_GGX_SmithCorrelated(s1111, s1113, s1114);
float s1119 = f_D_GGX(s1111, s1115);
return (s1117 * (s1118 * s1119));
}
void f_computeMultiscattering(const float2 s1151, const float3 s1152, const float s1153, inout float3 s1154, inout float3 s1155)
{
float3 s1156 = s1152;
float3 s1157 = ((s1156 * s1151.x) + (s1153 * s1151.y));
float s1158 = (s1151.x + s1151.y);
float s1159 = (1.0 - s1158);
float3 s115a = (s1156 + ((1.0 - s1156) * 0.0476190001));
float3 s115b = ((s1157 * s115a) / (1.0 - (s1159 * s115a)));
(s1154 += s1157);
(s1155 += (s115b * s1159));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 s115d, const float3 s115e, const float3 s115f, const float3 s1160, const float3 s1161, const _sPhysicalMaterial_0 s1162, inout _sReflectedLight_0 s1163)
{
float s1164 = clamp(dot(s115f, s115d._udirection), 0.0, 1.0);
float3 s1165 = (s1164 * s115d._ucolor);
float3 s1166 = f_BRDF_GGX__sPhysicalMaterial_0(s115d._udirection, s1160, s115f, s1162);
(s1163._udirectSpecular += ((s1165 * s1166) * s1162._umultiScatteringCompensation));
float3 s1167 = normalize((s115d._udirection + s1160));
float s1168 = clamp(dot(s1160, s1167), 0.0, 1.0);
float3 s1169 = f_F_Schlick(s1162._uspecularColor, s1162._uspecularF90, s1168);
float3 s116a = f_BRDF_Lambert(s1162._udiffuseContribution);
(s1163._udirectDiffuse += ((s1165 * s116a) * (1.0 - s1169)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s116c, const float3 s116d, const float3 s116e, const float3 s116f, const float3 s1170, const _sPhysicalMaterial_0 s1171, inout _sReflectedLight_0 s1172)
{
float3 s1173 = {0.0, 0.0, 0.0};
float3 s1174 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s1171._udfg, s1171._uspecularColor, s1171._uspecularF90, s1173, s1174);
float3 s1175 = ((s116c * f_BRDF_Lambert(s1171._udiffuseContribution)) * ((1.0 - s1173) - s1174));
(s1172._uindirectDiffuse += s1175);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s1177, const float3 s1178, const float3 s1179, const float3 s117a, const float3 s117b, const float3 s117c, const _sPhysicalMaterial_0 s117d, inout _sReflectedLight_0 s117e)
{
float3 s117f = {0.0, 0.0, 0.0};
float3 s1180 = {0.0, 0.0, 0.0};
float3 s1181 = {0.0, 0.0, 0.0};
float3 s1182 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s117d._udfg, s117d._uspecularColor, s117d._uspecularF90, s117f, s1180);
f_computeMultiscattering(s117d._udfg, s117d._udiffuseColor, s117d._uspecularF90, s1181, s1182);
float3 s1183 = lerp(s117f, s1181, s117d._umetalness);
float3 s1184 = lerp(s1180, s1182, s117d._umetalness);
float3 s1185 = (s1177 * (s1183 + s1184));
(s117e._uindirectSpecular += s1185);
}
float f_getShadow_float4(const uint s119e, in float2 s119f, in float s11a0, in float s11a1, in float s11a2, in float4 s11a3)
{
float s11a4 = {1.0};
(s11a3.xyz /= s11a3.w);
(s11a3.z += s11a1);
bool s146b = (s11a3.x >= 0.0);
if (s146b)
{
(s146b = (s11a3.x <= 1.0));
}
bool s146a = s146b;
if (s146a)
{
(s146a = (s11a3.y >= 0.0));
}
bool s1469 = s146a;
if (s1469)
{
(s1469 = (s11a3.y <= 1.0));
}
bool s11a5 = s1469;
bool s146c = s11a5;
if (s146c)
{
(s146c = (s11a3.z <= 1.0));
}
bool s11a6 = s146c;
if (s11a6)
{
float2 s11a7 = s119f;
float2 s11a8 = (s11a3.xy * s11a7);
float2 s11a9 = floor((s11a8 + 0.5));
float2 s11aa = ((s11a8 + 0.5) - s11a9);
(s11a9 = ((s11a9 - 0.5) / s11a7));
float2 s11ab = (3.0 - (2.0 * s11aa));
float2 s11ac = (1.0 + (2.0 * s11aa));
float2 s11ad = (((((2.0 - s11aa) / s11ab) - 1.0) / s11a7) * s11a2);
float2 s11ae = ((((s11aa / s11ac) + 1.0) / s11a7) * s11a2);
(s11a4 = ((((((s11ab.x * s11ab.y) * gl_texture2D_comparisonLod(s119e, vec3_ctor((s11a9 + s11ad), s11a3.z), 0.0)) + ((s11ac.x * s11ab.y) * gl_texture2D_comparisonLod(s119e, vec3_ctor((s11a9 + vec2_ctor(s11ae.x, s11ad.y)), s11a3.z), 0.0))) + ((s11ab.x * s11ac.y) * gl_texture2D_comparisonLod(s119e, vec3_ctor((s11a9 + vec2_ctor(s11ad.x, s11ae.y)), s11a3.z), 0.0))) + ((s11ac.x * s11ac.y) * gl_texture2D_comparisonLod(s119e, vec3_ctor((s11a9 + s11ae), s11a3.z), 0.0))) / 16.0));
}
return lerp(1.0, s11a4, s11a0);
}
float3x3 f_getTangentFrame(in float3 s11b0, in float3 s11b1, in float2 s11b2)
{
float3 s11b3 = ddx(s11b0);
float3 s11b4 = ddy(s11b0);
float2 s11b5 = ddx(s11b2);
float2 s11b6 = ddy(s11b2);
float3 s11b7 = s11b1;
float3 s11b8 = cross(s11b4, s11b7);
float3 s11b9 = cross(s11b7, s11b3);
float3 s11ba = ((s11b8 * s11b5.x) + (s11b9 * s11b6.x));
float3 s11bb = ((s11b8 * s11b5.y) + (s11b9 * s11b6.y));
float s11bc = max(dot(s11ba, s11ba), dot(s11bb, s11bb));
float s146d = {0};
if ((s11bc == 0.0))
{
(s146d = 0.0);
}
else
{
(s146d = rsqrt(s11bc));
}
float s11bd = s146d;
return mat3_ctor((s11ba * s11bd), (s11bb * s11bd), s11b7);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s11c0 = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s11c1 = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s11c2 = _uemissive;
{
float s11c3 = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s146e = {0};
if ((_uvDis >= 0.0))
{
(s146e = (s11c3 > _uvDis));
}
else
{
(s146e = (s11c3 < (-_uvDis)));
}
if (s146e)
{
discard;
}
if ((s11c3 > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s11c4 = int_ctor((_uvChi.z + 0.5));
int s11c5 = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s11c4, s11c5);
bool s11c6 = (s11c5 == 18);
if (s11c6)
{
(s11c5 = 5);
}
float3 s11c7 = {0.5, 0.5, 0.5};
(scbd = 0.0);
(scbc = 0.75);
(scbe = 1.0);
(scbf = 0.0);
(scc1 = 0.0);
(scc0 = float3(0.5, 0.5, 1.0));
float s11c8 = length(_uvViewPosition);
float s11c9 = (1.0 - smoothstep(5.0, 11.0, s11c8));
float2 s11ca = (_uvUvp * 1280.0);
if ((s11c4 < 12))
{
(scc0 = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s11c4))).xyz);
}
float s146f = {0};
if ((s11c4 == 11))
{
(s146f = 1.0);
}
else
{
(s146f = scc0.z);
}
(scbe = s146f);
if ((s11c4 < 8))
{
float s11cb = max(smoothstep(0.340000004, 0.159999996, scbe), smoothstep(0.720000029, 0.920000017, length(((scc0.xy * 2.0) - 1.0))));
(scbe = lerp(scbe, 0.720000029, s11cb));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), s11cb));
bool s1470 = (_uvChi.x > 44.5);
if (s1470)
{
(s1470 = (_uvChi.x < 49.5));
}
if (s1470)
{
(scbe = 0.920000017);
(scc0 = float3(0.5, 0.5, 1.0));
}
else
{
if ((s11c4 == 1))
{
(scbe = max(scbe, 0.75));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s1471 = (s11c5 != 2);
if (s1471)
{
(s1471 = (_uvCav > -5.0));
}
if (s1471)
{
(scbe = lerp(scbe, 1.0, 0.5));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s11c5 == 15))
{
(scbe = lerp(scbe, 1.0, 0.850000024));
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s1473 = (s11c4 == 3);
if (s1473)
{
(s1473 = (f_grezza(54.0).w > 0.5));
}
bool s1472 = s1473;
if (s1472)
{
(s1472 = (_uvRest.y > 0.600000024));
}
bool s11cc = s1472;
if (s11cc)
{
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = 1.0);
}
(scbb = 0.0);
bool s1474 = (_uvChi.x > 44.5);
if (s1474)
{
(s1474 = (_uvChi.x < 46.5));
}
bool s11cd = s1474;
bool s1475 = (_uvCav > -5.0);
if (s1475)
{
(s1475 = (!s11cd));
}
bool s11ce = s1475;
bool s147b = ((!gl_FrontFacing) && s11ce);
if (s147b)
{
(s147b = (_uvCav < 1.04999995));
}
bool s147a = s147b;
if (s147a)
{
(s147a = (s11c4 < 3));
}
bool s1479 = s147a;
if (s1479)
{
(s1479 = (abs(_uvRest.x) > 0.129999995));
}
bool s1478 = s1479;
if (s1478)
{
(s1478 = (abs(_uvRest.x) < 0.519999981));
}
bool s1477 = s1478;
if (s1477)
{
(s1477 = (_uvRest.y < 1.45000005));
}
bool s1476 = s1477;
if (s1476)
{
(s1476 = (_uvRest.y > 0.970000029));
}
if (s1476)
{
discard;
}
FLATTEN if ((s11c4 == 13))
{
float s11cf = floor((_uvUvp.x * 8.0));
float s11d0 = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s11d1 = (_uvUvp.y * 2000.0);
float s11d2 = abs((s11d0 - 0.5));
float4 s11d3 = f_tinta(0.0);
float4 s11d4 = f_tinta(1.0);
float4 s11d5 = f_tinta(2.0);
float3 s11d6 = f_davantiPista_int(_uvRest.y, (int_ctor(((f_grezza(59.0).w * 255.0) + 0.5)) - 1), s11d3.xyz, s11d4.xyz, f_tinta(3.0).xyz);
float s11d7 = max((fwidth(s11d1) * exp2(_uuScarto)), 0.00100000005);
(scbb = 1.0);
if ((_uvChi.x == 25.0))
{
float4 s11d8 = f_grezza(29.0);
int s11d9 = (int_ctor(((s11d8.w * 255.0) + 0.5)) - 1);
float s11da = {0};
if ((s11d9 < 7))
{
(s11d3.xyz = f_taglioCalzone_int(s11d3.xyz, f_lin_float4(s11d8), s11d9, 0.000600000028, s11da));
}
}
if ((s11cf < 0.5))
{
float s11db = smoothstep(0.135000005, 0.125, s11d2);
float s11dc = (smoothstep(0.170000002, 0.155000001, s11d2) * (1.0 - s11db));
float s11dd = ((smoothstep(0.0299999993, 0.0199999996, abs((s11d2 - 0.330000013))) * step(0.379999995, frac((s11d1 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s11d7)));
float s11de = frac(((s11d1 / 2.5999999) + (step(0.5, s11d0) * 0.5)));
float s11df = (smoothstep(0.119999997, 0.239999995, s11de) * smoothstep(0.879999995, 0.75999999, s11de));
float s11e0 = (1.0 - smoothstep(0.699999988, 1.60000002, s11d7));
(s11c7 = (s11d6 * 0.959999979));
(s11c7 = lerp(s11c7, (s11d5.xyz * 0.550000012), s11dc));
(s11c7 = lerp(s11c7, lerp((s11d5.xyz * 0.620000005), (s11d5.xyz * lerp(0.280000001, 1.14999998, s11df)), s11e0), s11db));
(s11c7 *= (1.0 + (0.5 * s11dd)));
(scbe = (1.0 - (0.550000012 * s11dc)));
(scc1 = (((((s11db * s11df) * s11e0) * 0.000600000028) - (s11dd * 0.000199999995)) * s11c9));
(scbc = lerp(0.819999993, 0.419999987, s11db));
(scbb = (1.0 - s11db));
}
else
{
if ((s11cf < 1.5))
{
(s11c7 = lerp(s11d5.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(scbc = 0.360000014);
(scbd = 0.550000012);
(scbb = 0.0);
}
else
{
if ((s11cf >= 3.0))
{
(s11c7 = f_tessutoCucito(_uvUvp, s11d3.xyz, s11d4.xyz, s11d5.xyz, scc1, scbc));
(scc1 *= s11c9);
}
else
{
if ((s11d1 >= 200.0))
{
float s147c = {0};
if ((_uvChi.x > 24.5))
{
(s147c = 1.0);
}
else
{
(s147c = 0.0);
}
(s11c7 = f_rifinituraTuta(s11d0, s11d1, s11d3.xyz, s11d4.xyz, s11d5.xyz, s11d6, s147c, scc1, scbc, scbd, scbb));
(scc1 *= s11c9);
}
else
{
(s11c7 = (s11d6 * 0.800000012));
float s11e1 = ((smoothstep(0.0179999992, 0.00999999978, abs((s11d2 - 0.400000006))) * step(0.379999995, frac((s11d1 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s11d7)));
(s11c7 *= (1.0 + (0.699999988 * s11e1)));
(scc1 = (((-s11e1) * 0.000199999995) * s11c9));
(scbc = 0.800000012);
}
}
}
}
}
else
{
FLATTEN if ((s11c5 == 8))
{
float4 s11e2 = f_grezza(55.0);
float4 s11e3 = f_grezza(56.0);
float3 s11e4 = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s11e2.x * 4.0) + 0.5)))).xyz;
bool s147d = (_uvUvp.x > 0.200000003);
if (s147d)
{
(s147d = (_uvUvp.y > 0.870000005));
}
bool s11e6 = s147d;
bool s147f = (!s11e6);
if (s147f)
{
(s147f = (_uvUvp.y > 0.61500001));
}
bool s147e = s147f;
if (s147e)
{
(s147e = (_uvRest.y > 1.54999995));
}
bool s11e7 = s147e;
float4 s11e8 = f_tinta(0.0);
if (s11e6)
{
(s11c7 = f_irideGente(s11e4, f_lin_float4(f_grezza(57.0)), _uvUvp, s11c8, _uvCav));
(scbc = 0.159999996);
(scc0.xy = float2(0.5, 0.5));
}
else
{
if (s11e7)
{
float s11e9 = (smoothstep(0.419999987, 0.600000024, (s11e4.y / max(0.00999999978, s11e4.x))) * smoothstep(0.0350000001, 0.119999997, s11e4.x));
(s11c7 = lerp((s11e4 * float3(1.35000002, 0.850000024, 0.819999993)), (float3(0.75999999, 0.689999998, 0.579999983) * lerp(0.5, 1.0, smoothstep(0.0500000007, 0.319999993, s11e4.x))), s11e9));
(scbc = lerp(0.850000024, 0.25999999, s11e9));
(scbe = lerp(0.300000012, 1.0, s11e9));
(scc2 = s11e9);
}
else
{
(s11e4 = lerp(float3(0.5, 0.223000005, 0.134000003), s11e4, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s11ea = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s153f = ((s11ea.x - 0.0480000004) / 0.0240000002);
float s1540 = ((s11ea.y - 1.64600003) / 0.0219999999);
float s1541 = (s11ea.x / 0.0179999992);
float s1542 = ((s11ea.y - 1.648) / 0.0170000009);
float s11eb = ((exp(((-(s153f * s153f)) - (s1540 * s1540))) + ((0.899999976 * exp(((-(s1541 * s1541)) - (s1542 * s1542)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s11ea.x)) * step(abs((s11ea.y - 1.66499996)), 0.0399999991)));
(s11c7 = ((s11e4 * s11e8.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s11c7 = lerp(s11c7, (s11c7 * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s11eb, 0.0, 1.0) * s11e3.y) * 0.550000012)));
{
float s11ec = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s11ed = (smoothstep(1.70000005, 1.73500001, s11ea.y) * s11ec);
float s11ee = (smoothstep(1.625, 1.60000002, s11ea.y) * s11ec);
float s1543 = ((s11ea.x - 0.0340000018) / 0.0160000008);
float s1544 = ((s11ea.y - 1.67200005) / 0.00800000038);
float s11ef = (exp(((-(s1543 * s1543)) - (s1544 * s1544))) * s11ec);
float s11f0 = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s11c7 *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s11ed) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s11ee)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s11ef)) * (1.0 + (s11f0 * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s11f1 = f_tinta(5.0).xyz;
float3 s11f2 = f_tinta(10.0).xyz;
float s11f3 = {0.0};
float s11f4 = {0.0};
float s11f5 = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s11f6 = f_grezza(58.0);
float3 s11f7 = f_testaModello_float4(_uvRest, s11f6);
float s11f8 = abs(degrees(atan_emu(s11f7.x, (s11f7.z - 0.00800000038))));
float s11f9 = f_attaccatura(s11f8, s11e3.z);
float s11fa = ((f_onde(vec2_ctor((s11f8 * 1.89999998), (s11f7.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s11f8 * 5.0), (s11f7.y * 160.0))) * 0.00600000005));
float s11fb = (((s11f7.y - s11f9) + s11fa) - 0.00800000038);
float s11fc = ((smoothstep(-0.00400000019, 0.00999999978, s11fb) * s11e3.x) * (1.0 - (s11f6.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s11f7.y - (s11fa * 2.0))))), smoothstep(68.0, 58.0, s11f8)))));
float s11fd = f_caso(floor((_uvUvp * 1500.0)));
(s11fc *= lerp(lerp(0.349999994, 1.0, s11fd), 1.0, smoothstep(0.449999988, 0.899999976, s11e3.x)));
(s11c7 = lerp(s11c7, (lerp(s11f1, s11c7, (0.300000012 * s11f6.w)) * lerp((0.579999983 + (0.360000014 * s11f5)), 0.800000012, s11f6.w)), clamp(s11fc, 0.0, 0.970000029)));
(s11f3 = s11fc);
(scbe *= (1.0 - (0.200000003 * s11fc)));
}
float3 s11fe = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s11ff = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, ((fwidth(_uvUvp.x) * exp2(_uuScarto)) * 2600.0))));
float s1200 = clamp(((max((s11fe.y * s11e2.y), (s11fe.z * s11e2.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s11ff))), 0.0, 0.920000017);
(s11c7 = lerp(s11c7, lerp((s11f2 * (0.699999988 + (0.400000006 * s11ff))), (s11c7 * 0.5), 0.180000007), s1200));
bool s1480 = (f_grezza(58.0).x > 0.100000001);
if (s1480)
{
(s1480 = (_uvRest.z > 0.0500000007));
}
if (s1480)
{
float4 s1201 = f_grezza(58.0);
float3 s1202 = f_testaModello_float4(_uvRest, s1201);
float s1203 = s1202.y;
float s1204 = abs(s1202.x);
float s1205 = ((1.69550002 + (0.00879999995 * sin((clamp(((s1204 - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s1204)));
float s1206 = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s1204))));
float s1207 = (((smoothstep(s1206, (s1206 * 0.25), abs((s1203 - s1205))) * smoothstep(0.0115, 0.0199999996, s1204)) * smoothstep(0.0595000014, 0.0500000007, s1204)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s1204 * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s11c7 = lerp(s11c7, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s1207 * 0.720000029)));
}
{
float s1208 = ((f_grezza(58.0).x * (1.0 - step(0.899999976, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s1208 > 0.5))
{
float2 s1209 = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s120a = ((_uvUvp.y * 1024.0) > 413.0);
float s1481 = {0};
if (s120a)
{
(s1481 = 18.5);
}
else
{
(s1481 = 16.5);
}
float s120b = (s1481 * sqrt(max(0.0, (1.0 - pow((s1209.x / 50.0), 2.20000005)))));
float s120c = (smoothstep(1.20000005, -1.20000005, (s1209.y - s120b)) * step(s1209.x, 50.0));
float s120d = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s120e = (s120c * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s120d * 91.0), 2.0))));
float3 s1482 = {0, 0, 0};
if ((s120d < 0.400000006))
{
(s1482 = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s1483 = {0, 0, 0};
if ((s120d < 0.699999988))
{
(s1483 = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s1483 = float3(0.980000019, 0.660000026, 0.600000024));
}
(s1482 = s1483);
}
float3 s120f = s1482;
(s11c7 *= lerp(float3(1.0, 1.0, 1.0), s120f, s120e));
(s11f4 = s120c);
}
}
(scbc = lerp(0.5, 0.720000029, s1200));
(scbc = lerp(scbc, 0.300000012, s11f4));
(scbc = lerp(scbc, 0.860000014, clamp(s11f3, 0.0, 1.0)));
float s1545 = (s11ea.x / 0.0299999993);
(scbc -= ((0.100000001 * exp((-(s1545 * s1545)))) * step(1.62, s11ea.y)));
float2 s1210 = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(scc0.xy += ((s1210 * s11e2.w) * 1.5));
(scc1 = (((s11f5 * 0.000119999997) + ((s1200 * s11f5) * 0.000600000028)) * s11c9));
(s11c7 = lerp(s11c7, (s11c7 * float3(0.899999976, 0.819999993, 0.800000012)), (s11e2.w * 0.300000012)));
{
float2 s1211 = (_uvUvp * 1450.0);
float s1212 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(s1211.x) * exp2(_uuScarto)), (fwidth(s1211.y) * exp2(_uuScarto)))));
if ((s1212 > 0.00999999978))
{
float2 s1213 = floor(s1211);
float2 s1214 = ((frac(s1211) - 0.5) - ((vec2_ctor(f_caso(s1213), f_caso((s1213 + 5.0))) - 0.5) * 0.600000024));
float s1546 = ((s11ea.x - 0.0199999996) / 0.0299999993);
float s1547 = ((s11ea.y - 1.65499997) / 0.0350000001);
float s1215 = ((smoothstep(0.340000004, 0.0500000007, length(s1214)) * (0.349999994 + (0.649999976 * f_caso((s1213 + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s1546 * s1546)) - (s1547 * s1547)))));
float s1216 = f_onde((_uvUvp * 210.0));
(scc1 -= (((s1215 * 5.99999985e-05) * s1212) * (1.0 - s1200)));
(s11c7 *= (1.0 - ((s1215 * 0.129999995) * s1212)));
(scbc += ((0.0799999982 * s1215) * s1212));
(s11c7 *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s1216 - 0.5) * 1.20000005) * s1212)));
}
}
if ((s11c8 < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s11e2.w, s11c8, scc1, scbc, scbe);
}
}
}
}
else
{
bool s1484 = (s11c5 == 7);
if ((!s1484))
{
(s1484 = (s11c5 == 9));
}
FLATTEN if (s1484)
{
float3 s1217 = f_tinta(0.0).xyz;
if ((s11c5 == 9))
{
(s11c7 = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
(s11c7 = ((lerp(s11c7, float3(0.5, 0.223000005, 0.134000003), smoothstep(0.0520000011, 0.0120000001, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))))) * s1217) * float3(1.85000002, 2.9000001, 3.5999999)));
(scbc = 0.550000012);
}
else
{
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = 1.0);
(s11c7 = ((float3(0.5, 0.223000005, 0.134000003) * s1217) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s11c7, s11c8);
}
}
else
{
FLATTEN if ((s11c4 == 12))
{
float4 s1218 = f_tinta(0.0);
float4 s1219 = f_tinta(1.0);
float4 s121a = f_tinta(2.0);
float s121b = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s121c = ((_uvUvp.y * 2.0) - 1.0);
float s121d = max((fwidth(s121b) * exp2(_uuScarto)), 0.00999999978);
float s121e = max((fwidth(s121c) * exp2(_uuScarto)), 0.00100000005);
float s121f = (1.0 - smoothstep(0.600000024, 2.20000005, s121d));
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = 1.0);
float s1220 = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s1221 = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s1222 = (smoothstep((0.0199999996 + s121e), (0.0199999996 - s121e), s121c) * smoothstep(9.0, 11.0, s121b));
float s1223 = (smoothstep((-9.0 - s121d), (-9.0 + s121d), s121b) * smoothstep((9.0 + s121d), (9.0 - s121d), s121b));
(s11c7 = (s1218.xyz * (0.860000014 + (0.219999999 * s1220))));
(scbc = 0.720000029);
(scc1 = (((s1221 - 0.5) * 0.000199999995) * s121f));
float s1224 = (step(0.5, frac((s121b * 0.550000012))) * (1.0 - s1222));
(s11c7 *= (1.0 - ((0.0700000003 * s1224) * s121f)));
float s1225 = smoothstep(0.0500000007, 0.349999994, s121c);
float s1226 = ((s1225 * smoothstep(76.0, 80.0, s121b)) * smoothstep(102.0, 98.0, s121b));
float s1227 = (abs((frac(((s121b - 104.0) / 11.5)) - 0.5)) * 11.5);
float s1228 = ((s1225 * smoothstep(104.0, 106.0, s121b)) * smoothstep(1.60000002, 0.200000003, s1227));
(scc1 -= ((s1228 * 0.0013) * s121f));
(s11c7 *= (1.0 - ((0.400000006 * s1228) * s121f)));
(scbe *= (1.0 - ((0.300000012 * s1228) * s121f)));
float s1229 = min(min(abs((s121b - 78.0)), abs((s121b - 100.0))), abs((s121b - 40.0)));
float s122a = (s1225 * smoothstep(1.5, 0.200000003, s1229));
(scc1 += (((s1226 * 0.00120000006) * s121f) - ((s122a * 0.00100000005) * s121f)));
(s11c7 = lerp(s11c7, (s1219.xyz * (0.899999976 + (0.200000003 * s1220))), (s1226 * 0.850000024)));
(s11c7 *= (1.0 - ((0.349999994 * s122a) * s121f)));
(s11c7 = lerp(s11c7, (s1219.xyz * ((0.620000005 + (0.300000012 * s1220)) + (0.180000007 * s1221))), s1222));
(scbc = lerp(scbc, 0.550000012, s1222));
(scc1 += ((s1222 * (((s1221 - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s121b * 0.550000012) + (3.0 * s1220)))) * smoothstep(12.0, 40.0, s121b)))) * s121f));
float s122b = (smoothstep(0.100000001, 0.0199999996, abs((s121c - 0.0199999996))) * smoothstep(12.0, 16.0, s121b));
(scc1 -= ((s122b * 0.000899999985) * s121f));
(s11c7 *= (1.0 - ((0.400000006 * s122b) * s121f)));
float s122c = ((smoothstep(0.0500000007, 0.0, abs((abs((s121c - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s121b / 3.4000001)))) * smoothstep(12.0, 16.0, s121b));
(s11c7 = lerp(s11c7, ((s11c7 * 1.60000002) + 0.0500000007), ((s122c * 0.5) * s121f)));
(s11c7 = lerp(s11c7, (s121a.xyz * (0.850000024 + (0.200000003 * s1221))), s1223));
(scc1 += ((s1223 * 0.00139999995) * s121f));
if ((s121b < -9.0))
{
float s122d = sin((s121b * 1.70000005));
(scc1 += ((s122d * 0.000500000024) * s121f));
(s11c7 *= (0.860000014 + ((0.100000001 * s122d) * s121f)));
}
float3 s122e = (_uvRest * 1000.0);
float s122f = ((f_onde(vec2_ctor(((s122e.x * 0.109999999) + (s122e.z * 0.0500000007)), ((s122e.y * 0.109999999) - (s122e.z * 0.0799999982)))) * 0.600000024) + (f_onde(vec2_ctor(((s122e.x * 0.370000005) + (s122e.z * 0.209999993)), ((s122e.y * 0.349999994) - (s122e.z * 0.239999995)))) * 0.400000006));
float s1230 = (smoothstep(0.600000024, 0.74000001, s122f) * s1225);
(s11c7 = lerp(s11c7, float3(0.800000012, 0.850000024, 0.910000026), ((s1230 * smoothstep(60.0, 110.0, s121b)) * 0.419999987)));
(scbc = lerp(scbc, 0.860000014, (s1230 * 0.600000024)));
}
else
{
FLATTEN if ((s11c5 == 10))
{
float4 s1231 = f_tinta(0.0);
(s11c7 = s1231.xyz);
(scbc = s1231.w);
float s1232 = (_uvChi.x - 30.0);
float s1233 = _uvRest.y;
float s1234 = ((_uvUvp.y - 0.5) * 40.0);
float s1235 = ((fwidth((_uvUvp.x * 1000.0)) * exp2(_uuScarto)) + (fwidth((_uvRest.y * 1000.0)) * exp2(_uuScarto)));
float s1236 = (1.0 - smoothstep(0.5, 1.60000002, s1235));
bool s1237 = (f_tinta((-s1232)).w > 0.5);
(scc0 = float3(0.5, 0.5, 1.0));
(scbe = clamp((0.620000005 + (s1233 * 3.20000005)), 0.5, 1.0));
float s1238 = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s1239 = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s123a = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s1233 * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s1233 * 83.0))) * 0.349999994));
float2 s123b = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s123c = ((s123b.x * 0.246999994) + (s123b.y * 0.968999982));
float s123d = ((s123b.x * 0.968999982) - (s123b.y * 0.246999994));
float s123e = (max((fwidth(s123c) * exp2(_uuScarto)), (fwidth(s1233) * exp2(_uuScarto))) * 1000.0);
float s123f = (1.0 - smoothstep(0.5, 1.60000002, s123e));
if ((s1232 > 3.5))
{
(scbd = 0.899999976);
(scbc = (0.300000012 + (0.180000007 * s1238)));
}
else
{
if ((s1232 > 2.5))
{
(scbc = 0.819999993);
(s11c7 *= (0.800000012 + (0.400000006 * s1238)));
(s11c7 += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s123a)) * step(s1233, 0.0599999987)));
(scc1 = ((s1239 * 0.000300000014) * s1236));
}
else
{
bool s1485 = s1237;
if (s1485)
{
(s1485 = (s1232 < 1.5));
}
if (s1485)
{
float s1240 = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s1548 = ((s1240 - 0.0920000002) / 0.0299999993);
float s1241 = ((exp((-(s1548 * s1548))) * smoothstep(0.0549999997, 0.0850000009, s1233)) * smoothstep(0.135000005, 0.100000001, s1233));
float s1242 = sin(((s1240 * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(scc1 = ((((s1239 - 0.5) * 0.000500000024) + ((s1241 * s1242) * 0.00100000005)) * s1236));
(s11c7 *= ((0.800000012 + (0.25999999 * s1238)) + (0.159999996 * s1239)));
(s11c7 *= (1.0 - ((0.219999999 * s1241) * smoothstep(0.200000003, -0.899999976, s1242))));
float s1243 = ((smoothstep(0.5, 0.779999971, s123a) * max(smoothstep(0.135000005, 0.165000007, s1240), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s1233));
(s11c7 = lerp(s11c7, ((s11c7 * 1.45000005) + 0.0350000001), (s1243 * 0.699999988)));
(scbc += ((0.100000001 * s1239) + (0.119999997 * s1243)));
if ((s1232 > 0.5))
{
(scbc = 0.850000024);
(scc1 += ((0.00079999998 * s1236) * s1239));
}
else
{
float s1244 = ((((s123c - 0.145999998) + ((s123d * s123d) * 9.0)) + ((s1233 - 0.0700000003) * 0.349999994)) * 1000.0);
float s1245 = (((s123c - 0.061999999) + ((s1233 - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s1244) < abs(s1234)))
{
(s1234 = s1244);
}
bool s1486 = (abs(s123d) > 0.0240000002);
if (s1486)
{
(s1486 = (abs(s1245) < abs(s1234)));
}
if (s1486)
{
(s1234 = s1245);
}
(scc1 += (((smoothstep(-0.600000024, 0.400000006, s1244) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s1245) * step(0.0240000002, abs(s123d))) * 0.000600000028)) * s123f));
(s1236 = max(s1236, s123f));
float s1246 = abs((abs(s1234) - 2.20000005));
float s1487 = {0};
if ((abs((s1234 - s1244)) < 0.00999999978))
{
(s1487 = (s123d * 1000.0));
}
else
{
float s1488 = {0};
if ((abs((s1234 - s1245)) < 0.00999999978))
{
(s1488 = (s1233 * 1200.0));
}
else
{
(s1488 = (_uvUvp.x * 1000.0));
}
(s1487 = s1488);
}
float s1247 = (smoothstep(0.75, 0.25, s1246) * step(0.340000004, frac((s1487 / 3.79999995))));
(scc1 -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s1234))) * s1236));
(scc1 += ((0.000500000024 * s1247) * s1236));
(s11c7 *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s1234))) * s1236)));
(s11c7 = lerp(s11c7, ((s11c7 * 1.89999998) + 0.0599999987), ((s1247 * 0.75) * s1236)));
}
}
else
{
if ((s1232 > 1.5))
{
float s1489 = {0};
if (s1237)
{
(s1489 = 0.800000012);
}
else
{
(s1489 = 0.360000014);
}
(scbc = s1489);
if (s1237)
{
(s11c7 *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(scbc = (s1231.w + (0.100000001 * s1238)));
(s11c7 *= (0.930000007 + (0.100000001 * s1238)));
if ((s1232 < 0.5))
{
(scc1 += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s123d - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s1233)) * s123f));
}
int s1248 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s148b = (s1248 >= 0);
if (s148b)
{
(s148b = (s123d > 0.0));
}
bool s148a = s148b;
if (s148a)
{
(s148a = (s1233 < 0.109999999));
}
if (s148a)
{
float s148c = {0};
if ((_uvRest.x > 0.0))
{
(s148c = -0.0120000001);
}
else
{
(s148c = 0.0120000001);
}
float2 s1249 = f_scritta_int(s1248, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s123c), s1233), vec2_ctor(s148c, 0.0469999984), 0.0900000036);
float s124a = smoothstep(0.25, 0.75, max(s1249.x, s1249.y));
float3 s148d = {0, 0, 0};
if ((dot(s1231.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s148d = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s148d = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s11c7 = lerp(s11c7, s148d, s124a));
}
float s124b = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s1233));
(s11c7 = lerp(s11c7, ((s11c7 * 0.699999988) + 0.159999996), ((s124b * 0.5) * s1236)));
(scbc += ((0.25 * s124b) * s1236));
}
}
}
}
float s124c = max(s123e, ((fwidth(s123d) * exp2(_uuScarto)) * 1000.0));
bool s148e = (!s1237);
if (s148e)
{
(s148e = (s11c9 > 0.00100000005));
}
if (s148e)
{
float s124d = (s11c9 * (1.0 - smoothstep(0.540000021, 1.64999998, s124c)));
float s124e = (s11c9 * (1.0 - smoothstep(1.70000005, 5.19999981, s124c)));
float s124f = ((s1239 - 0.5) * s124d);
float s1250 = (s1238 - 0.5);
bool s1251 = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s1232 < 1.5))
{
float s1252 = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s11c9);
float s1253 = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s1233 - 0.0260000005))));
float s1254 = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s1233 - 0.119999997) - (0.0419999994 * s123c)))));
float s1255 = (max(s1253, s1254) * s124e);
float s1256 = max(s1252, (0.560000002 * s1255));
(scbe *= (1.0 - (0.560000002 * s1256)));
float s1257 = max(smoothstep(0.103, 0.158000007, s123c), (1.0 - smoothstep(-0.108000003, -0.075000003, s123c)));
float s1258 = max(s1257, smoothstep(0.0250000004, 0.0460000001, abs(s123d)));
float s1259 = ((s1258 * (1.0 - smoothstep(0.0359999985, 0.0900000036, s1233))) * smoothstep(0.319999993, 0.680000007, s123a));
float s125a = abs((frac(((((270.0 * s1233) + (15.0 * s123c)) + (7.0 * abs(s123d))) + (0.189999998 * s1250))) - 0.5));
float s125b = (((1.0 - smoothstep(0.0149999997, 0.140000001, s125a)) * s1259) * s124d);
float3 s125c = (s11c7 * ((0.949999988 + (0.0719999969 * s1250)) + (0.0520000011 * s124f)));
(s125c = lerp(s125c, vec3_ctor(dot(s11c7, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s11c7 = (lerp(s11c7, s125c, s11c9) * (1.0 - (0.379999995 * s1256))));
(s11c7 = lerp(s11c7, ((s11c7 * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s125b * 0.709999979)));
float s148f = {0};
if ((s1232 < 0.5))
{
(s148f = 0.540000021);
}
else
{
(s148f = 0.610000014);
}
float s125d = ((s148f + (0.0900000036 * s1250)) + (0.0949999988 * s124f));
float s125e = max(0.0, ((scbc - s1231.w) - (0.100000001 * s1238)));
(scbc = lerp(scbc, (((s125d + (0.104999997 * s1259)) + (0.100000001 * s1256)) + s125e), s11c9));
(scc1 += (((0.00013 * s124f) - (0.000220000002 * s125b)) - (0.000349999988 * s1255)));
}
else
{
if ((s1232 > 3.5))
{
float s125f = abs((frac((((590.0 * s1233) + (34.0 * s123c)) - (0.0799999982 * s1250))) - 0.5));
float s1260 = ((0.25 - s125f) * s124d);
float s1490 = {0};
if (s1251)
{
(s1490 = 0.419999987);
}
else
{
(s1490 = 0.219999999);
}
float3 s1261 = lerp(s11c7, float3(0.460000008, 0.50999999, 0.560000002), s1490);
(s11c7 = (lerp(s11c7, s1261, s11c9) * ((1.0 + (0.219999999 * s1260)) + (0.0549999997 * s124f))));
(scbd = lerp(scbd, 0.75999999, s11c9));
(scbc = lerp(scbc, ((0.414999992 + (0.140000001 * s1260)) + (0.0799999982 * s124f)), s11c9));
(scc1 += (s1260 * 0.000150000007));
}
else
{
if ((s1232 > 2.5))
{
float s1262 = (1.0 - smoothstep(0.0189999994, 0.0240000002, s1233));
float s1263 = smoothstep(0.0260000005, 0.0520000011, abs((s123c - 0.0109999999)));
float s1264 = abs((frac(((56.0 * s123c) + (8.0 * abs(s123d)))) - 0.5));
float s1265 = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s1264)) * s1262) * s1263) * s124e);
float s1266 = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s1233)) * s1263) * s11c9);
(s11c7 *= ((1.0 - (0.379999995 * s1265)) + (0.100000001 * s124f)));
(s11c7 += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s1266));
(scbe *= (1.0 - (0.340000004 * s1265)));
float s1491 = {0};
if (s1251)
{
(s1491 = 0.74000001);
}
else
{
(s1491 = 0.860000014);
}
(scbc = lerp(scbc, ((s1491 + (0.0500000007 * s124f)) - (0.119999997 * s1265)), s11c9));
(scc1 += ((0.000230000005 * s124f) - (0.000850000011 * s1265)));
}
else
{
float s1267 = ((0.25 - abs((frac(((242.0 * s1233) + (15.0 * s123d))) - 0.5))) * s124d);
(s11c7 *= ((1.0 + (0.180000007 * s1267)) + (0.0649999976 * s124f)));
(scbc = lerp(scbc, ((0.50999999 + (0.0649999976 * s1250)) + (0.115000002 * s1267)), s11c9));
(scc1 += (0.000300000014 * s1267));
}
}
}
}
float s1268 = ((f_onde(vec2_ctor(((s123c * 62.0) + (s1233 * 21.0)), ((s123d * 74.0) + (s1233 * 83.0)))) * 0.620000005) + (f_onde(vec2_ctor(((s123c * 171.0) - (s1233 * 60.0)), ((s123d * 160.0) + (s1233 * 214.0)))) * 0.379999995));
float s1269 = ((smoothstep(0.0489999987, 0.00600000005, (s1233 + (0.0340000018 * (s1268 - 0.5)))) * smoothstep(0.560000002, 0.689999998, s1268)) * step(0.00150000001, s1233));
(s11c7 = lerp(s11c7, float3(0.779999971, 0.829999983, 0.899999976), (s1269 * 0.779999971)));
(scbc = lerp(scbc, 0.860000014, s1269));
(scbd *= (1.0 - s1269));
(scc1 += ((s1269 * 0.000600000028) * s123f));
if (s1237)
{
(s11c7 *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s1233))));
}
}
else
{
FLATTEN if ((s11c5 == 20))
{
float s126a = (_uvUvp.x * 32.0);
float s126b = floor(s126a);
float s126c = clamp(((frac(s126a) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s126d = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s126e = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s126f = (_uvChi.x - (s126e * 5.0));
float3 s1270 = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s126e * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s1270 = max(s1270, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s1492 = (s126f > 0.5);
if (s1492)
{
(s1492 = (s126f < 1.5));
}
if (s1492)
{
(s11c7 = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s126c * 22.0)))))));
(scbc = 0.800000012);
}
else
{
float s1271 = step(1.5, s126e);
float s1272 = floor((s126b / 8.0));
float s1493 = {0};
if ((s1272 < 0.5))
{
(s1493 = 5.0);
}
else
{
float s1494 = {0};
if ((s1272 < 1.5))
{
(s1494 = 12.0);
}
else
{
float s1495 = {0};
if ((s1272 < 2.5))
{
(s1495 = 34.0);
}
else
{
(s1495 = 64.0);
}
(s1494 = s1495);
}
(s1493 = s1494);
}
float s1273 = s1493;
float s1274 = step(1.5, s1272);
float s1275 = ((s126c * s1273) + (((s126c * (1.0 - s126c)) * s1273) * ((0.135000005 * sin((((s126d * (7.0 + (s1271 * 2.0))) + s126b) + (2.5999999 * s126c)))) + ((s1274 * 0.0500000007) * sin((((s126d * 13.0) + (s126c * 9.0)) + (s126b * 2.0)))))));
float s1276 = floor(s1275);
float s1277 = f_caso(vec2_ctor((s1276 + 0.5), (s126b + 0.5)));
float s1278 = f_caso(vec2_ctor(((s126b * 3.0) + 1.5), (s1276 + 7.5)));
float s1279 = max((fwidth(s1275) * exp2(_uuScarto)), 0.00100000005);
float s127a = f_caso(vec2_ctor((floor((s1275 / 5.0)) + 0.5), (s126b + 9.5)));
float s127b = step(floor((_uvUvp.y * 16.0)), 0.5);
float s127c = (s11c9 * (1.0 - smoothstep(0.5, 1.39999998, s1279)));
if ((s126e == 2.0))
{
float s127d = (s11c9 * (1.0 - s127c));
(s1277 = lerp(s1277, (0.349999994 + (0.300000012 * frac((s126b * 0.617999971)))), (0.730000019 * s127d)));
(s1278 = lerp(s1278, 0.5, (0.519999981 * s127d)));
}
if ((s11c8 < 14.0))
{
float s127e = max((fwidth(s126d) * exp2(_uuScarto)), 0.00400000019);
float s127f = smoothstep(lerp(0.550000012, 0.219999999, s127b), 1.0, s126d);
float s1280 = smoothstep(0.289999992, 0.50999999, abs((s126c - 0.5)));
float s1496 = {0};
if ((s1271 > 0.5))
{
(s1496 = (0.460000008 + (0.540000021 * s1277)));
}
else
{
(s1496 = (0.660000026 + (0.340000004 * s1277)));
}
float s1281 = (clamp((((lerp(s1496, (1.0 - (0.460000008 * ((0.349999994 * s1277) + (0.649999976 * s127a)))), s1274) - s126d) / s127e) + 0.5), 0.0, 1.0) * clamp((((s126d - (lerp(lerp(0.159999996, 0.0700000003, s127b), 0.300000012, ((step(1.5, s126e) * step(s126e, 2.5)) * step(0.5, s1272))) * s1278)) / s127e) + 0.5), 0.0, 1.0));
float s1497 = {0};
if ((s1272 < 0.5))
{
(s1497 = 0.620000005);
}
else
{
float s1498 = {0};
bool s1499 = (s126e > 1.5);
if (s1499)
{
(s1499 = (s126e < 2.5));
}
if (s1499)
{
(s1498 = 0.340000004);
}
else
{
(s1498 = 0.540000021);
}
(s1497 = s1498);
}
float s1282 = (s1497 - ((lerp(0.460000008, 0.219999999, (step(1.5, s126e) * step(s126e, 2.5))) * max(max(s127f, (s1280 * smoothstep(0.119999997, 0.5, s126d))), ((s1274 * 0.550000012) * smoothstep(0.100000001, 0.449999988, s126d)))) * (0.349999994 + lerp(s1278, ((s127a * 0.600000024) + (s1278 * 0.600000024)), s1274))));
float s1283 = (((s1282 - abs((frac(s1275) - 0.5))) / s1279) + 0.5);
(s1281 *= lerp(lerp(1.0, min(1.0, (2.0 * s1282)), s11c9), clamp(s1283, 0.0, 1.0), s127c));
if ((s1281 < 0.119999997))
{
discard;
}
(s1017 = smoothstep(0.119999997, 0.75, s1281));
}
float s149a = {0};
bool s149b = (s126e > 1.5);
if (s149b)
{
(s149b = (s126e < 2.5));
}
if (s149b)
{
(s149a = 0.720000029);
}
else
{
float s149c = {0};
if ((s1272 < 0.5))
{
(s149c = 0.74000001);
}
else
{
(s149c = 0.360000014);
}
(s149a = s149c);
}
float s149d = {0};
if ((s126f > 2.5))
{
(s149d = 1.20000005);
}
else
{
float s149e = {0};
if ((s126f > 1.5))
{
(s149e = 0.720000029);
}
else
{
(s149e = 1.0);
}
(s149d = s149e);
}
float s1549 = (abs((frac(s1275) - 0.5)) * 2.0);
(s11c7 = ((((((s1270 * lerp(lerp(s149a, 0.899999976, s127b), 1.0, smoothstep(0.0, 0.419999987, s126d))) * lerp(1.0, (0.620000005 + (0.75999999 * s1277)), (0.25 + (0.75 * s127c)))) * lerp(1.0, (0.74000001 + (0.519999981 * s127a)), (s1274 * (0.400000006 + (0.600000024 * s11c9))))) * (1.0 - ((0.300000012 * s127c) * (s1549 * s1549)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s1275 * 0.449999988) * 11.0) / s1273) + s126b), (s126d * 9.0)))))) * s149d));
(s11c7 += ((s1270 * 0.100000001) * smoothstep(0.550000012, 1.0, s126d)));
float s149f = {0};
bool s14a0 = (s126f > 1.5);
if (s14a0)
{
(s14a0 = (s126f < 2.5));
}
if (s14a0)
{
(s149f = 0.449999988);
}
else
{
(s149f = 1.0);
}
(s1016 = ((s149f * smoothstep(0.0199999996, 0.300000012, s126d)) * (0.600000024 + (0.800000012 * s1277))));
(scbc = 0.680000007);
{
float s1284 = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s1284 > 0.00999999978))
{
float s14a1 = {0};
bool s14a2 = (s126e > 1.5);
if (s14a2)
{
(s14a2 = (s126e < 2.5));
}
if (s14a2)
{
(s14a1 = 1.0);
}
else
{
(s14a1 = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s1285 = ((s14a1 * s1284) * smoothstep(0.300000012, 0.949999988, ((s126d + (0.5 * (s1277 - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s11c7 = lerp(s11c7, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s1285)));
(s1016 *= (1.0 - s1285));
}
}
(scbe = lerp(lerp(0.449999988, 0.949999988, s127b), 1.0, smoothstep(0.0, 0.5, s126d)));
float3 s1286 = f_fibraCapelli(s126c, s126d, s126b, s127c, s1271, s1273);
(s11c7 *= (s1286.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s126d)), s11c9)));
if ((s126e == 2.0))
{
float s1287 = smoothstep(0.200000003, 0.699999988, dot(s1270, float3(0.213, 0.714999974, 0.0719999969)));
float s1288 = max(s11c7.x, max(s11c7.y, s11c7.z));
float s1289 = smoothstep(0.0199999996, 0.300000012, s126d);
float s128a = smoothstep(0.579999983, 0.980000019, s126d);
(s11c7 *= lerp(1.0, ((0.779999971 + (0.219999999 * s1289)) / (1.0 + (0.670000017 * max(0.0, (s1288 - 0.400000006))))), s11c9));
(s1016 *= lerp(1.0, (lerp(0.689999998, 0.340000004, s1287) * (1.0 - (0.419999987 * s128a))), s11c9));
(scbc += (0.0799999982 * s11c9));
(s1017 *= lerp(1.0, ((0.600000024 + (0.400000006 * s1289)) * (1.0 - (0.319999993 * s128a))), s11c9));
}
bool s14a3 = (s126f > 3.5);
if (s14a3)
{
(s14a3 = (s126e == 1.0));
}
if (s14a3)
{
(s11c7 *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s126d)));
(scbc = 0.75999999);
(s1016 *= 0.25999999);
}
(s1014 = vec3_ctor(((frac(s1275) - 0.5) + s1286.y), ((s1277 - 0.5) + s1286.z), s127c));
}
}
else
{
FLATTEN if ((s11c5 == 6))
{
float3 s128b = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s128c = f_tinta(0.0);
float s128d = ((s128b.y * 0.949999988) + ((s128b.x - 0.5) * 1.5));
bool s14a4 = (s11c8 < 14.0);
if (s14a4)
{
(s14a4 = (s128d < 0.340000004));
}
if (s14a4)
{
discard;
}
{
float s128e = f_grezza(56.0).w;
bool s14a5 = (s128e > 0.200000003);
if (s14a5)
{
(s14a5 = (s128e < 0.5));
}
if (s14a5)
{
float s14a6 = {0};
if ((s128e > 0.349999994))
{
(s14a6 = 1.24000001);
}
else
{
(s14a6 = 1.0);
}
float s128f = s14a6;
float s1290 = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s128f));
if ((abs((_uvRest.y - s1290)) < (0.0329999998 * s128f)))
{
discard;
}
}
bool s14a7 = (s128e > 0.5);
if (s14a7)
{
float s14a8 = {0};
if ((s128e > 0.899999976))
{
(s14a8 = 1.64999998);
}
else
{
(s14a8 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s14a7 = (_uvRest.y > s14a8));
}
if (s14a7)
{
discard;
}
}
{
float s1291 = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s1292 = ((f_onde(vec2_ctor((s1291 * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s1291 * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s128b.x = lerp(s128b.x, clamp(((s128b.x * 0.550000012) + (s1292 * 0.550000012)), 0.0, 1.0), s11c9));
}
(s11c7 = ((s128c.xyz * ((0.200000003 + ((1.54999995 * s128b.x) * s128b.x)) + (0.150000006 * s128b.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(scbc = lerp(0.620000005, 0.460000008, s128b.x));
(scbf = 0.349999994);
(scc1 = ((s128b.x * 0.00219999999) * s11c9));
(scbe *= (0.449999988 + (0.550000012 * s128b.x)));
}
else
{
float3 s1293 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s11c4, 7)))).xyz;
float4 s1294 = f_tinta(0.0);
if (s11c6)
{
float3 s1295 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s1294 = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s1296 = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s1294.xyz = lerp(s1294.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s1295 - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s1296)), smoothstep(1.04999995, 0.850000024, (length(((s1295 - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s1296)))));
(s1294.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s1295 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s11c7 = s1294.xyz);
(scbc = s1294.w);
bool s1297 = (s11c4 < 6);
bool s14a9 = s11ce;
if (s14a9)
{
(s14a9 = (s11c4 < 2));
}
if (s14a9)
{
(s1293.y = 0.0);
}
float s14aa = {0};
if ((s11c5 == 15))
{
(s14aa = 0.620000005);
}
else
{
(s14aa = 1.0);
}
(scbb = s14aa);
float4 s1298 = f_tinta(1.0);
float4 s1299 = f_tinta(2.0);
float4 s129a = f_tinta(3.0);
if ((s11c5 == 2))
{
bool s14ab = (s11c4 == 2);
if (s14ab)
{
(s14ab = (_uvUvp.y > 0.977999985));
}
bool s129b = s14ab;
bool s14ad = (s11c4 == 2);
if (s14ad)
{
(s14ad = (_uvUvp.y > 0.644999981));
}
bool s14ac = s14ad;
if (s14ac)
{
(s14ac = (!s129b));
}
bool s129c = s14ac;
float s129d = abs(_uvRest.x);
float2 s14ae = {0, 0};
if ((s11c4 == 2))
{
float2 s14af = {0, 0};
if (s129c)
{
(s14af = vec2_ctor((atan_emu((((s129d + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), lerp((_uvRest.y * 11.0), (((_uvRest.y - s129d) * 7.5999999) + 6.21000004), smoothstep(0.170000002, 0.25999999, s129d))));
}
else
{
(s14af = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s14ae = s14af);
}
else
{
(s14ae = (_uvRest.xy * 11.0));
}
float2 s129e = s14ae;
bool s14b0 = s129b;
if (s14b0)
{
(s14b0 = (_uvUvp.x > 0.119999997));
}
if (s14b0)
{
(s129e += float2(0.310000002, 0.430000007));
}
float2 s129f = frac(s129e);
float2 s12a0 = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s129f) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s129f));
float2 s12a1 = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s129f) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s129f));
float s12a2 = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s11ca.x + s11ca.y) * 0.219999999))))), s11c9);
(s11c7 = lerp(s11c7, s1298.xyz, ((0.5 * s12a0.x) * s12a2)));
(s11c7 = lerp(s11c7, s1298.xyz, ((0.5 * s12a0.y) * (1.79999995 - s12a2))));
(s11c7 = lerp(s11c7, s1299.xyz, (0.600000024 * max(s12a1.x, s12a1.y))));
}
else
{
if ((s11c5 == 3))
{
bool s14b1 = (s11c4 == 2);
if (s14b1)
{
(s14b1 = (_uvUvp.y > 0.644999981));
}
bool s12a3 = s14b1;
float s12a4 = abs(_uvRest.x);
float s12a5 = ((((s12a4 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s14b2 = {0};
if (s12a3)
{
(s14b2 = lerp(_uvRest.y, (1.42999995 - s12a5), smoothstep(0.0, 0.075000003, (s12a5 + 0.0120000001))));
}
else
{
(s14b2 = _uvRest.y);
}
float s12a6 = s14b2;
float s12a7 = (atan_emu((((s12a4 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s12a5 * 0.149000004))) * 0.636600018);
float s12a8 = step(abs((s12a6 - 1.34000003)), 0.0549999997);
float s12a9 = (step(abs((s12a6 - 1.26199996)), 0.00999999978) + step(abs((s12a6 - 1.41799998)), 0.00999999978));
float s14b3 = {0};
if (s12a3)
{
(s14b3 = (s12a7 + 0.5));
}
else
{
(s14b3 = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s12aa = vec2_ctor(s14b3, (((s12a6 - 1.34000003) / 0.109999999) + 0.5));
float s12ab = (s12a8 * f_norve(s12aa));
(s12ab = max(s12ab, (s12a9 * step(0.5, frac(((s12aa.x * 6.0) + (step(0.5, frac((s12a6 * 100.0))) * 0.5)))))));
float s14b4 = {0};
if (s12a3)
{
(s14b4 = (s12a7 * 3.0));
}
else
{
(s14b4 = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s12ac = (((1.0 - s12a8) * step(length((frac(vec2_ctor(s14b4, (s12a6 * 24.0))) - 0.5)), 0.109999999)) * step(s12a6, 1.24000001));
(s11c7 = lerp(s11c7, s1298.xyz, clamp((s12ab + s12ac), 0.0, 1.0)));
(s11c7 = lerp(s11c7, s1299.xyz, (s12a9 * (1.0 - s12ab))));
}
else
{
if ((s11c5 == 4))
{
float s12ad = (_uvRest.y + (_uvRest.x * 0.550000012));
float s12ae = frac(((s12ad * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s14b5 = {0, 0, 0};
if ((s12ae < 0.300000012))
{
(s14b5 = s1294.xyz);
}
else
{
float3 s14b6 = {0, 0, 0};
if ((s12ae < 0.5))
{
(s14b6 = s1298.xyz);
}
else
{
float3 s14b7 = {0, 0, 0};
if ((s12ae < 0.620000005))
{
(s14b7 = s1299.xyz);
}
else
{
float3 s14b8 = {0, 0, 0};
if ((s12ae < 0.800000012))
{
(s14b8 = s129a.xyz);
}
else
{
(s14b8 = s1294.xyz);
}
(s14b7 = s14b8);
}
(s14b6 = s14b7);
}
(s14b5 = s14b6);
}
(s11c7 = s14b5);
float s12af = (step(0.800000012, s12ae) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s11c7 = lerp(s11c7, s1299.xyz, s12af));
}
else
{
if ((s11c5 == 12))
{
float2 s12b0 = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s12b1 = floor(s12b0);
float2 s12b2 = ((frac(s12b0) - 0.5) - ((vec2_ctor(f_caso(s12b1), f_caso((s12b1 + 9.0))) - 0.5) * 0.5));
float s12b3 = length(s12b2);
float s12b4 = atan_emu(s12b2.y, s12b2.x);
float s12b5 = smoothstep(0.0199999996, -0.0199999996, ((s12b3 - 0.200000003) - (0.0599999987 * cos((s12b4 * 5.0)))));
(s11c7 = lerp(s11c7, s1299.xyz, (s12b5 * 0.899999976)));
(s11c7 = lerp(s11c7, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s12b3)));
}
else
{
if ((s11c5 == 13))
{
float2 s12b6 = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s12b7 = ((f_onde(s12b6) * 0.699999988) + (f_onde((s12b6 * 2.29999995)) * 0.300000012));
(s11c7 = lerp(s11c7, s1298.xyz, smoothstep(0.5, 0.519999981, s12b7)));
}
else
{
if ((s11c5 == 14))
{
float2 s12b8 = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s12b9 = floor(s12b8);
float2 s12ba = (frac(s12b8) - 0.5);
float s12bb = length((s12ba + ((vec2_ctor(f_caso(s12b9), f_caso((s12b9 + 3.0))) - 0.5) * 0.400000006)));
(s11c7 = lerp(s11c7, s1298.xyz, ((smoothstep(0.400000006, 0.340000004, s12bb) * smoothstep(0.159999996, 0.219999999, s12bb)) * step(0.25, (f_caso((s12b9 + 5.0)) + (0.300000012 * sin((atan_emu(s12ba.y, s12ba.x) * 3.0))))))));
(s11c7 = lerp(s11c7, ((s1299.xyz * 0.600000024) + (s11c7 * 0.300000012)), smoothstep(0.200000003, 0.140000001, s12bb)));
}
else
{
if ((s11c5 == 16))
{
(s11c7 = lerp(s11c7, s1298.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s14b9 = s1297;
if (s14b9)
{
(s14b9 = (s11c5 != 5));
}
if (s14b9)
{
bool s12bc = (s11c4 == 5);
bool s12bd = (s11c4 == 2);
bool s14bd = (!s12bd);
if (s14bd)
{
(s14bd = (!s12bc));
}
bool s14bc = s14bd;
if (s14bc)
{
(s14bc = (s11c5 != 4));
}
bool s14bb = s14bc;
if (s14bb)
{
(s14bb = (s11c5 != 13));
}
bool s14ba = s14bb;
if (s14ba)
{
(s14ba = (s11c5 != 14));
}
if (s14ba)
{
(s11c7 = lerp(s11c7, s1298.xyz, smoothstep(0.400000006, 0.600000024, s1293.x)));
}
if (s12bc)
{
(s1015 = f_dirndl(s11c7, s1298.xyz, s129a.xyz, s11c9));
if ((_uvRest.y > 0.99000001))
{
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.800000012));
(scbe = lerp(scbe, 1.0, 0.699999988));
}
}
else
{
if ((!s12bd))
{
(s11c7 = lerp(s11c7, s1299.xyz, smoothstep(0.400000006, 0.600000024, s1293.y)));
}
}
bool s14c1 = s12bd;
if (s14c1)
{
(s14c1 = (_uvUvp.y < 0.977999985));
}
bool s14c0 = s14c1;
if (s14c0)
{
(s14c0 = (s129a.w > 0.0199999996));
}
bool s14bf = s14c0;
if (s14bf)
{
(s14bf = (_uvRest.y < 1.53999996));
}
bool s14be = s14bf;
if (s14be)
{
(s14be = (abs(_uvRest.x) < 0.170000002));
}
if (s14be)
{
float s12be = abs(_uvRest.x);
float s14c2 = {0};
if ((_uvRest.z > 0.0))
{
(s14c2 = 0.0879999995);
}
else
{
(s14c2 = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s12bf = s14c2;
float s12c0 = max((fwidth(s12be) * exp2(_uuScarto)), 0.00039999999);
float s12c1 = smoothstep((0.0175000001 + s12c0), (0.0175000001 - s12c0), abs((s12be - s12bf)));
float s12c2 = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s12c1 = max(s12c1, (smoothstep((0.0189999994 + s12c2), (0.0189999994 - s12c2), abs((_uvRest.y - 1.28499997))) * step(s12be, 0.0879999995))));
}
float s12c3 = (((smoothstep(0.0144999996, 0.0135000004, abs((s12be - s12bf))) * smoothstep(0.0115, 0.0125000002, abs((s12be - s12bf)))) * s11c9) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s11c7 = lerp(s11c7, ((s129a.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s12c3))), s12c1));
(scbc = lerp(scbc, 0.5, s12c1));
(scc1 += (s12c1 * 0.00159999996));
}
else
{
bool s14c4 = s12bd;
if (s14c4)
{
(s14c4 = (s11c5 == 2));
}
bool s14c3 = s14c4;
if (s14c3)
{
(s14c3 = (s1293.y > 0.5));
}
if (s14c3)
{
(s11c7 *= 0.800000012);
}
}
bool s14c5 = (s11c4 == 1);
if (s14c5)
{
(s14c5 = (s1293.z > 0.5));
}
if (s14c5)
{
(s11c7 = (s1298.xyz * 0.699999988));
}
}
bool s14c7 = (s11c5 == 1);
if ((!s14c7))
{
(s14c7 = (s11c5 == 3));
}
bool s14c6 = s14c7;
if ((!s14c6))
{
bool s14ca = (s11c4 == 7);
if (s14ca)
{
(s14ca = (s11c5 == 0));
}
bool s14c9 = s14ca;
if (s14c9)
{
(s14c9 = (_uvChi.x > 34.5));
}
bool s14c8 = s14c9;
if (s14c8)
{
(s14c8 = (_uvChi.x < 39.5));
}
(s14c6 = s14c8);
}
FLATTEN if (s14c6)
{
float2 s12c4 = (s11ca * float2(0.200000003, 0.239999995));
float s12c5 = abs((frac(s12c4.x) - 0.5));
float s12c6 = (sqrt(max(0.0, (0.25 - (s12c5 * s12c5)))) * (0.699999988 + (0.300000012 * sin(((s12c4.y + (s12c5 * 1.39999998)) * 6.28299999)))));
(scc1 = (((s12c6 * 0.00159999996) * s11c9) * step(float_ctor_int(s11c4), 6.0)));
(s11c7 *= lerp(1.0, (0.720000029 + (0.620000005 * s12c6)), s11c9));
(scbc = 0.920000017);
(scbf = 0.550000012);
}
else
{
FLATTEN if ((s11c5 == 5))
{
float s12c7 = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s12c8 = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s11c4 < 6))
{
(s11c7 = lerp(s11c7, s1298.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s11c4), 2.0))));
}
(s11c7 *= lerp(0.949999988, ((0.5 + (0.550000012 * s12c7)) + (0.349999994 * s12c8)), ((s11c9 * 0.600000024) + 0.400000006)));
(scc1 = (((s12c7 * 0.00200000009) + (s12c8 * 0.00300000003)) * s11c9));
(scbc = 0.970000029);
(scbf = 1.0);
(scc0.xy = lerp(scc0.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
FLATTEN if ((s11c5 == 11))
{
float s12c9 = ((f_onde((s11ca * 0.159999996)) * 0.600000024) + (f_onde((s11ca * 0.449999988)) * 0.400000006));
(s11c7 *= (0.75 + (0.400000006 * s12c9)));
(scc1 = ((s12c9 * 0.000600000028) * s11c9));
(scbc = (0.620000005 + (0.200000003 * s12c9)));
float s14cb = {0};
if ((s11c4 == 4))
{
(s14cb = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s14cb = 0.0);
}
float s12ca = s14cb;
(s11c7 *= (1.0 + (0.0 * s12ca)));
bool s14cc = (s11c4 == 4);
if (s14cc)
{
(s14cc = (_uvChi.x == 20.0));
}
FLATTEN if (s14cc)
{
f_cuoioGente(s11c7, max((fwidth(s11ca.x) * exp2(_uuScarto)), (fwidth(s11ca.y) * exp2(_uuScarto))), s11c9);
}
}
else
{
if ((s11c5 == 17))
{
(scbc = 0.949999988);
(scbf = 0.5);
float s12cb = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s11c7 *= (0.879999995 + (0.200000003 * s12cb)));
(scc1 = ((s12cb * 0.00039999999) * s11c9));
}
else
{
float4 s12cc = f_grezza(59.0);
float s12cd = {0};
float s12ce = step(0.5, s12cc.z);
float s12cf = max((fwidth(s11ca.x) * exp2(_uuScarto)), (fwidth(s11ca.y) * exp2(_uuScarto)));
float s12d0 = (1.0 - smoothstep(0.280000001, 0.75, s12cf));
float s12d1 = (1.0 - smoothstep(1.20000005, 4.0, s12cf));
float s12d2 = f_onde((s11ca * 0.0350000001));
float s12d3 = ((f_onde((s11ca * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s11ca * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s12d4 = (1.0 - (abs(((f_onde(((s11ca * 0.061999999) + 3.0)) + (0.5 * f_onde((s11ca * 0.150000006)))) - 0.75)) * 1.60000002));
float s12d5 = sin(((s11ca.x + s11ca.y) * 3.5999999));
float s12d6 = max(smoothstep(0.419999987, 0.469999999, abs((frac((s11ca.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s11ca.y / 6.0)) - 0.5))));
if ((s11c5 == 15))
{
(scc1 = ((((0.000479999988 * s12d4) * s12d1) + (0.000300000014 * f_onde((s11ca * 0.219999999)))) * s11c9));
(scbc = (0.620000005 + (0.119999997 * (s12d3 - 0.5))));
(scbf = 0.119999997);
(s12cd = (((0.899999976 + (0.159999996 * s12d2)) * (1.0 + ((s12d5 * 0.0700000003) * s12d0))) * lerp(1.0, (0.899999976 + (0.200000003 * s12d3)), s12d1)));
}
else
{
(scc1 = ((((lerp((s12d5 * 5.99999985e-05), (s12d6 * 9.99999975e-05), s12ce) * s12d0) + ((lerp(0.000220000002, 0.000620000006, s12ce) * s12d4) * s12d1)) + (0.000549999997 * f_onde((s11ca * float2(0.0500000007, 0.0340000018))))) * s11c9));
(s12cd = (((0.899999976 + (0.159999996 * s12d2)) * lerp(1.0, (0.800000012 + (0.400000006 * s12d3)), (s12d1 * 0.800000012))) * (1.0 + (lerp((s12d5 * 0.100000001), ((-s12d6) * 0.129999995), s12ce) * s12d0))));
(scbc = clamp((max(scbc, lerp(0.819999993, 0.699999988, s12ce)) + (0.100000001 * (s12d3 - 0.5))), 0.600000024, 0.949999988));
(scbf = lerp(0.300000012, 0.100000001, s12ce));
}
bool s14ce = (s11c4 < 2);
if (s14ce)
{
(s14ce = (_uvChi.x == 15.0));
}
bool s14cd = s14ce;
if (s14cd)
{
bool s14cf = (s11c5 == 0);
if ((!s14cf))
{
(s14cf = (s11c5 == 15));
}
(s14cd = s14cf);
}
if (s14cd)
{
f_giaccaNeve_int(s11c7, s1294.xyz, s1298.xyz, s129a.xyz, (int_ctor(((s12cc.w * 255.0) + 0.5)) - 1), (s11c5 == 15), (s12ce > 0.5), s12cf, s11c9, s12d3, s12d4, smoothstep(0.400000006, 0.600000024, s1293.y));
}
bool s14d1 = (s11c4 == 2);
if (s14d1)
{
(s14d1 = (_uvChi.x == 15.0));
}
bool s14d0 = s14d1;
if (s14d0)
{
bool s14d2 = (s11c5 == 0);
if ((!s14d2))
{
(s14d2 = (s11c5 == 2));
}
(s14d0 = s14d2);
}
if (s14d0)
{
float4 s12d7 = f_grezza(19.0);
int s12d8 = int_ctor(((s12d7.w * 255.0) + 0.5));
if ((_uvUvp.y > 0.977999985))
{
f_collettoGente(s11c7, (_uvUvp.x > 0.5), s12cf, s11c9);
}
else
{
bool s14d3 = (s12d8 > 0);
if (s14d3)
{
(s14d3 = (s12d8 < 4));
}
if (s14d3)
{
f_camiciaGente_int(s11c7, f_lin_float4(s12d7), s12d8, s12cf, s11c9, (s129a.w > 0.0199999996));
}
}
}
bool s14d5 = (s11c4 == 3);
if (s14d5)
{
(s14d5 = (_uvChi.x == 25.0));
}
bool s14d4 = s14d5;
if (s14d4)
{
bool s14d7 = (s11c5 == 0);
if ((!s14d7))
{
(s14d7 = (s11c5 == 4));
}
bool s14d6 = s14d7;
if ((!s14d6))
{
(s14d6 = (s11c5 == 19));
}
(s14d4 = s14d6);
}
if (s14d4)
{
float4 s12d9 = f_grezza(29.0);
int s14d8 = {0};
if ((s11c5 == 0))
{
(s14d8 = (int_ctor(((s12d9.w * 255.0) + 0.5)) - 1));
}
else
{
(s14d8 = -1);
}
int s12da = s14d8;
if ((s12da < 7))
{
f_calzoniNeve_int(s11c7, s1294.xyz, f_lin_float4(s12d9), s12da, s12cf, s11c9, s12d3);
}
}
(s11c7 *= s12cd);
}
}
}
}
if (s11c6)
{
float3 s12db = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s12dc = length(((s12db - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s12dd = length(((s12db - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s12de = max((abs((s12db.x - 0.00899999961)) / 0.00850000046), max((abs((s12db.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s12db.z) / 0.00100000005)));
bool s14d9 = (s12dc < 1.0);
if ((!s14d9))
{
(s14d9 = (s12dd < 1.0));
}
if (s14d9)
{
(s11c7 = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s14da = {0};
if ((s12dc < 1.0))
{
(s14da = 0.0599999987);
}
else
{
(s14da = 0.319999993);
}
(scbc = s14da);
(scc1 = 0.0);
(scbf = 0.0);
}
else
{
if ((s12de < 1.0))
{
(s11c7 = f_lin_float4(f_grezza(39.0)));
(scbc = 0.300000012);
(scc1 = 0.0);
(scbf = 0.0);
}
}
}
if ((s11c4 == 5))
{
(scc1 += s1015);
}
bool s14db = s11cd;
if (s14db)
{
(s14db = (_uvCav > -5.0));
}
if (s14db)
{
float s14dc = {0};
if ((_uvChi.x > 45.5))
{
(s14dc = 0.400000006);
}
else
{
(s14dc = 1.0);
}
float s12df = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s14dc, _uvCopre.z);
(scbe *= lerp(0.349999994, 1.0, s12df));
(s11c7 *= lerp(0.550000012, 1.0, s12df));
}
bool s14dd = s11cd;
if (s14dd)
{
(s14dd = (s11c9 > 0.00999999978));
}
if (s14dd)
{
(scc1 += f_cappuccio(s11c7, (_uvChi.x - 45.0), (s11c5 == 15), s11c9));
}
bool s14e1 = (_uvChi.x >= 15.0);
if (s14e1)
{
(s14e1 = (_uvChi.x <= 25.0));
}
bool s14e0 = s14e1;
if ((!s14e0))
{
(s14e0 = (_uvChi.x == 45.0));
}
bool s14df = s14e0;
if (s14df)
{
(s14df = (s11c4 < 6));
}
bool s14de = s14df;
if (s14de)
{
(s14de = (s11c5 != 5));
}
if (s14de)
{
float s14e2 = {0};
if ((_uvChi.x == 25.0))
{
(s14e2 = 0.850000024);
}
else
{
(s14e2 = 0.800000012);
}
float s12e0 = s14e2;
float s14e3 = {0};
if ((s11c5 == 15))
{
(s14e3 = 0.720000029);
}
else
{
(s14e3 = s12e0);
}
(scbc = max(scbc, s14e3));
}
if ((s11c5 == 19))
{
float3 s12e1 = (s1299.xyz * (0.879999995 + (0.219999999 * f_onde((s11ca * 0.5)))));
float s12e2 = abs(_uvRest.x);
float s12e3 = _uvRest.y;
bool s14e4 = (s11c4 != 13);
if (s14e4)
{
(s14e4 = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) == 28));
}
if (s14e4)
{
(s11c7 = f_mimeticaGente(s11c7, s1298.xyz));
}
bool s14e5 = (s11c4 == 0);
if (s14e5)
{
(s14e5 = (_uvCav < 1.01999998));
}
if (s14e5)
{
bool s12e4 = (_uvUvp.y > 0.644999981);
bool s14e6 = (_uvRest.z > 0.0);
if (s14e6)
{
(s14e6 = (!s12e4));
}
bool s12e5 = s14e6;
float s12e6 = ((((s12e2 - 0.209999993) * 0.694999993) - ((s12e3 - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s14e7 = {0};
if (s12e4)
{
(s14e7 = (0.075000003 - s12e6));
}
else
{
(s14e7 = -1.0);
}
float s12e7 = s14e7;
float s14e8 = {0};
if (s12e4)
{
(s14e8 = abs((s12e6 - 0.204999998)));
}
else
{
(s14e8 = abs((s12e3 - 1.27499998)));
}
float s12e8 = s14e8;
float s12e9 = max((fwidth(s12e7) * exp2(_uuScarto)), 0.000300000014);
float s12ea = max((fwidth(s12e8) * exp2(_uuScarto)), 0.000300000014);
(s11c7 = lerp(s11c7, (s1298.xyz * (0.899999976 + (0.159999996 * f_onde((s11ca * 0.0350000001))))), smoothstep((-s12e9), s12e9, s12e7)));
bool s14e9 = (!s12e4);
if (s14e9)
{
(s14e9 = (s12e3 < 1.24000001));
}
if (s14e9)
{
float s12eb = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s11c7 = lerp(s11c7, s1298.xyz, (smoothstep(s12e9, (-s12e9), s12eb) * step(0.100000001, s12e2))));
}
(s11c7 = lerp(s11c7, s12e1, smoothstep((0.00319999992 + s12e9), (0.00319999992 - s12e9), abs(s12e7))));
(scc1 += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s12e7))) * s11c9));
(s11c7 = lerp(s11c7, s12e1, smoothstep((0.0199999996 + s12ea), (0.0199999996 - s12ea), s12e8)));
float s12ec = smoothstep((0.00499999989 + s12ea), (0.00499999989 - s12ea), abs((s12e8 - 0.0274999999)));
(s11c7 = lerp(s11c7, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s11ca.x + s11ca.y) * 0.5)))))), s12ec));
(scbc = lerp(scbc, 0.340000004, s12ec));
(scbb *= (1.0 - s12ec));
(scbf *= (1.0 - s12ec));
float s12ed = abs((s12e8 - 0.0170000009));
float s12ee = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s12ea), s12ed));
float s12ef = (1.0 - smoothstep(0.000699999975, 0.00300000003, s12ea));
float s12f0 = ((s12ee * s12ef) * step(0.370000005, frac((s11ca.x / 3.79999995))));
(scc1 += (((0.000520000001 * s12f0) - (0.000300000014 * s12ee)) * s11c9));
(s11c7 = ((s11c7 * (1.0 - ((0.319999993 * s12ee) * s12ef))) + (s12f0 * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s12e5)
{
float2 s12f1 = vec2_ctor((s12e2 - 0.112000003), (s12e3 - 1.21200001));
float2 s12f2 = (abs(s12f1) - float2(0.0460000001, 0.0209999997));
float2 s12f3 = (abs(vec2_ctor((s12e2 - 0.118000001), (s12e3 - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s12f4 = min(abs(max(s12f2.x, s12f2.y)), abs(max(s12f3.x, s12f3.y)));
float s12f5 = min(max(s12f2.x, s12f2.y), max(s12f3.x, s12f3.y));
(s11c7 *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s12f4))));
(scc1 += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s12f5)) * s11c9));
(s11c7 = lerp(s11c7, ((s11c7 * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s12f5 + 0.00449999981))) * step(0.400000006, frac(((s11ca.x + s11ca.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max((fwidth(s11ca.x) * exp2(_uuScarto)), (fwidth(s11ca.y) * exp2(_uuScarto))))))));
float2 s12f6 = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s12f7 = max(abs(s12f6.x), abs(s12f6.y));
float s12f8 = max((fwidth(s12f6.x) * exp2(_uuScarto)), (fwidth(s12f6.y) * exp2(_uuScarto)));
if ((s12f7 < 1.10000002))
{
int s12f9 = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s12fa = (s1298.xyz * 0.600000024);
float s12fb = (((s12f6.y - 0.620000005) + (abs(s12f6.x) * 0.419999987)) / -0.340000004);
float s12fc = (((step(0.0, s12fb) * step(s12fb, float_ctor_int(s12f9))) * step(abs(s12f6.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s12fb) - 0.419999987))));
(s12fa = lerp(s12fa, float3(0.74000001, 0.75, 0.769999981), s12fc));
(s12fa = lerp(s12fa, s12e1, smoothstep((0.860000014 - s12f8), 0.860000014, s12f7)));
(s11c7 = lerp(s11c7, s12fa, smoothstep((1.0 + s12f8), (1.0 - s12f8), s12f7)));
(scc1 += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s12f7)) * s11c9));
}
}
bool s14ea = s12e4;
if (s14ea)
{
(s14ea = ((((s12e2 - 0.209999993) * 0.703000009) + ((s12e3 - 1.42799997) * 0.694999993)) > 0.0));
}
if (s14ea)
{
float2 s12fd = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s12e6)), float2(0.0, -0.129999995), 0.519999981);
float s12fe = smoothstep(0.25, 0.75, s12fd.x);
(s11c7 = lerp(s11c7, float3(0.779999971, 0.790000021, 0.800000012), s12fe));
(s11c7 = lerp(s11c7, s12e1, (smoothstep(0.25, 0.75, s12fd.y) * (1.0 - s12fe))));
}
}
else
{
bool s14eb = (s11c4 == 3);
if (s14eb)
{
(s14eb = (_uvCav < 1.01999998));
}
if (s14eb)
{
float s12ff = abs((_uvRest.z + 0.0120000001));
float s1300 = max((fwidth(s12ff) * exp2(_uuScarto)), 0.000300000014);
float s1301 = (smoothstep(0.0219999999, 0.0, (abs((s12e3 - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s11c7 = lerp(s11c7, (s1298.xyz * 0.800000012), (s1301 * 0.800000012)));
(s11c7 = lerp(s11c7, s12e1, (smoothstep((0.0209999997 + s1300), (0.0209999997 - s1300), s12ff) * step(0.129999995, s12e2))));
}
}
bool s14ed = (s11c4 == 0);
if ((!s14ed))
{
(s14ed = (s11c4 == 3));
}
bool s14ec = s14ed;
if (s14ec)
{
(s14ec = (_uvCav < 1.01999998));
}
if (s14ec)
{
f_divisaGente_int(s11c7, s11c4, max((fwidth(s11ca.x) * exp2(_uuScarto)), (fwidth(s11ca.y) * exp2(_uuScarto))), s11c9);
}
}
bool s14f0 = (s11c4 == 0);
if ((!s14f0))
{
(s14f0 = (s11c4 == 1));
}
bool s14ef = s14f0;
if ((!s14ef))
{
(s14ef = (s11c4 == 3));
}
bool s14ee = s14ef;
if (s14ee)
{
bool s14f2 = (s11c5 == 0);
if ((!s14f2))
{
(s14f2 = (s11c5 == 15));
}
bool s14f1 = s14f2;
if ((!s14f1))
{
(s14f1 = (s11c5 == 19));
}
(s14ee = s14f1);
}
if (s14ee)
{
int4 s1302 = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s1302.x > 0))
{
int s1303 = (s1302.x - 1);
float2 s1304 = {0.0, 0.0};
float s1305 = step(0.0, _uvRest.z);
float s1306 = abs(_uvRest.x);
if ((s11c5 != 19))
{
if ((s11c4 < 3))
{
float2 s14f3 = {0, 0};
if ((s1306 > 0.234999999))
{
(s14f3 = float2(0.0, 0.0));
}
else
{
float2 s14f4 = {0, 0};
if ((s1305 > 0.5))
{
float s14f5 = {0};
if ((s11c5 == 15))
{
(s14f5 = 1.37600005);
}
else
{
(s14f5 = 1.35099995);
}
(s14f4 = f_scritta_int(s1303, _uvRest.xy, vec2_ctor(0.0790000036, s14f5), 0.115999997));
}
else
{
float2 s14f6 = {0, 0};
if ((s1302.y > 0))
{
float2 s14f7 = {0, 0};
if ((s1302.y > 2))
{
(s14f7 = float2(0.0, 1.36000001));
}
else
{
float2 s14f8 = {0, 0};
if ((s1302.y > 1))
{
(s14f8 = float2(0.0, 1.20500004));
}
else
{
(s14f8 = float2(0.0, 1.41499996));
}
(s14f7 = s14f8);
}
float s14f9 = {0};
if ((s1302.y > 2))
{
(s14f9 = 0.400000006);
}
else
{
(s14f9 = 0.239999995);
}
(s14f6 = f_scritta_int(s1303, vec2_ctor((-_uvRest.x), _uvRest.y), s14f7, s14f9));
}
else
{
(s14f6 = float2(0.0, 0.0));
}
(s14f4 = s14f6);
}
(s14f3 = s14f4);
}
(s1304 = s14f3);
}
else
{
if ((s1305 > 0.5))
{
(s1304 = f_scritta_int(s1303, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s11c4 == 0))
{
float2 s14fa = {0, 0};
if ((s1306 > 0.234999999))
{
(s14fa = float2(0.0, 0.0));
}
else
{
float2 s14fb = {0, 0};
if ((s1305 > 0.5))
{
(s14fb = f_scritta_int(s1303, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s14fb = f_scritta_int(s1303, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s14fa = s14fb);
}
(s1304 = s14fa);
}
}
float s14fc = {0};
if ((s11c4 < 2))
{
(s14fc = smoothstep(0.400000006, 0.600000024, s1293.x));
}
else
{
(s14fc = 0.0);
}
float s1307 = dot(lerp(s1294.xyz, s1298.xyz, s14fc), float3(0.300000012, 0.550000012, 0.150000006));
float3 s14fd = {0, 0, 0};
bool s14fe = (s11c5 == 19);
if ((!s14fe))
{
(s14fe = (s1307 < 0.219999999));
}
if (s14fe)
{
(s14fd = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s14fd = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s1308 = s14fd;
float s1309 = smoothstep(0.25, 0.75, s1304.x);
(s11c7 = lerp(s11c7, s1308, s1309));
float3 s14ff = {0, 0, 0};
if ((s11c5 == 19))
{
(s14ff = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s14ff = s1308);
}
(s11c7 = lerp(s11c7, s14ff, (smoothstep(0.25, 0.75, s1304.y) * (1.0 - s1309))));
(scbc = lerp(scbc, 0.419999987, s1309));
(scbb *= (1.0 - (0.649999976 * s1309)));
(scc1 += ((s1309 * 0.000300000014) * s11c9));
}
}
if (s11ce)
{
float s130a = clamp(_uvCav, 0.0, 1.0);
float s130b = clamp((-_uvCav), 0.0, 1.0);
float s130c = dot(s11c7, float3(0.300000012, 0.550000012, 0.150000006));
(s11c7 = lerp(s11c7, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s130c), s11c7, 1.03999996)) * 0.699999988), (s130a * 0.75)));
(s11c7 = lerp(s11c7, ((lerp(vec3_ctor(s130c), s11c7, 0.860000014) * 1.13) + 0.00600000005), (s130b * 0.699999988)));
(scbe *= (1.0 - (0.449999988 * s130a)));
bool s1500 = (s11c4 == 0);
if ((!s1500))
{
(s1500 = (s11c4 == 3));
}
if (s1500)
{
float2 s1501 = {0, 0};
if ((s11c4 == 0))
{
(s1501 = float2(57.0, 1222.0));
}
else
{
(s1501 = float2(52.0, -99.0));
}
float2 s130d = s1501;
float s130e = min(min(abs((s11ca.y - s130d.x)), abs(((s11ca.y - s130d.x) - 5.0))), min(abs((s11ca.y - s130d.y)), abs(((s11ca.y - s130d.y) + 5.0))));
float s130f = max((fwidth(s11ca.y) * exp2(_uuScarto)), 0.00100000005);
float s1310 = ((smoothstep((0.75 + (s130f * 0.5)), 0.349999994, s130e) * step(0.360000014, frac((s11ca.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s130f, (fwidth(s11ca.x) * exp2(_uuScarto))))));
(s11c7 = lerp(s11c7, ((s11c7 * 1.5) + 0.0199999996), (s1310 * 0.800000012)));
(scc1 -= ((smoothstep(2.4000001, 0.400000006, s130e) * 0.000349999988) * s11c9));
}
if ((_uvCav > 1.04999995))
{
(s11c7 = lerp(s11c7, ((lerp(vec3_ctor(s130c), s11c7, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(scbc = 0.699999988);
}
}
float s1311 = (1.0 - smoothstep(20.0, 38.0, s11c8));
bool s1503 = (s1311 > 0.00999999978);
if (s1503)
{
(s1503 = (s11c4 < 6));
}
bool s1502 = s1503;
if (s1502)
{
(s1502 = (s11c5 != 5));
}
if (s1502)
{
float s1504 = {0};
if ((s11c5 == 15))
{
(s1504 = 1.79999995);
}
else
{
float s1505 = {0};
if ((s11c4 == 2))
{
(s1505 = 1.39999998);
}
else
{
(s1505 = 1.0);
}
(s1504 = s1505);
}
float s1312 = f_viva_int(s11c4, s1504);
(scc1 += (s1312 * s1311));
float s1313 = (clamp(((-s1312) * 170.0), 0.0, 1.0) * s1311);
(s11c7 *= (1.0 - (0.300000012 * s1313)));
(scbe *= (1.0 - (0.400000006 * s1313)));
}
bool s1506 = (s11c4 < 6);
if (s1506)
{
(s1506 = (s11c4 != 2));
}
if (s1506)
{
float s1314 = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s11c7 = lerp(s11c7, ((s11c7 * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s1314 * (0.349999994 + (0.400000006 * f_onde((s11ca * 0.0299999993)))))));
}
}
}
}
}
}
}
}
bool s150c = (_uvChi.x > 14.5);
if (s150c)
{
(s150c = (_uvChi.x < 29.5));
}
bool s150b = s150c;
if ((!s150b))
{
bool s150d = (_uvChi.x > 44.5);
if (s150d)
{
(s150d = (_uvChi.x < 49.5));
}
(s150b = s150d);
}
bool s150a = s150b;
if (s150a)
{
(s150a = (scbd < 0.100000001));
}
bool s1509 = s150a;
if (s1509)
{
bool s150f = (s11c4 < 6);
if ((!s150f))
{
(s150f = (s11c4 == 13));
}
bool s150e = s150f;
if ((!s150e))
{
(s150e = (s11c4 == 7));
}
(s1509 = s150e);
}
bool s1508 = s1509;
if (s1508)
{
(s1508 = (s11c5 != 5));
}
bool s1507 = s1508;
if (s1507)
{
(s1507 = (s11c5 != 20));
}
if (s1507)
{
bool s1511 = (s11c4 == 13);
if (s1511)
{
(s1511 = (_uvChi.x > 24.5));
}
bool s1510 = s1511;
if (s1510)
{
(s1510 = (_uvChi.x < 28.5));
}
bool s1315 = s1510;
bool s1316 = ((s11c4 == 3) || s1315);
float s1317 = (1.0 - smoothstep(20.0, 38.0, s11c8));
bool s1512 = s1315;
if (s1512)
{
(s1512 = (s1317 > 0.00999999978));
}
if (s1512)
{
float s1318 = (f_viva_int(3, 1.0) * s1317);
float s1319 = clamp(((-s1318) * 170.0), 0.0, 1.0);
(scc1 += s1318);
(s11c7 *= (1.0 - (0.300000012 * s1319)));
(scbe *= (1.0 - (0.400000006 * s1319)));
}
bool s1513 = s1316;
if (s1513)
{
(s1513 = (!s11ce));
}
if (s1513)
{
float s131a = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s131b = vec2_ctor(((0.0879999995 + (0.0289999992 * s131a)) - abs(_uvRest.x)), _uvRest.z);
float s131c = (0.238999993 + (0.0670000017 * clamp((((s131b.x / (length(s131b) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s131d = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00079999998);
(s11c7 = lerp(s11c7, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s131c + s131d), (s131c - s131d), _uvRest.y) * smoothstep((0.152999997 - s131d), (0.152999997 + s131d), _uvRest.y))));
}
bool s1514 = (s1317 > 0.00999999978);
if (s1514)
{
bool s1515 = s1316;
if ((!s1515))
{
bool s1517 = (s11c4 < 2);
if (s1517)
{
(s1517 = (s11c5 == 0));
}
bool s1516 = s1517;
if (s1516)
{
(s1516 = (!s11ce));
}
(s1515 = s1516);
}
(s1514 = s1515);
}
if (s1514)
{
float s1518 = {0};
if (s1316)
{
float s1519 = {0};
if (s11ce)
{
(s1519 = 0.159999996);
}
else
{
float s151a = {0};
if ((s11c4 == 13))
{
(s151a = 0.75);
}
else
{
(s151a = 1.0);
}
(s1519 = s151a);
}
(s1518 = (f_cadeCalzone(_uvRest) * s1519));
}
else
{
(s1518 = f_cadeGiacca(_uvRest));
}
float s131e = (s1518 * s1317);
float s131f = clamp(((-s131e) * 200.0), 0.0, 1.0);
(scc1 += s131e);
(s11c7 *= ((1.0 - (0.340000004 * s131f)) + (0.100000001 * clamp((s131e * 300.0), 0.0, 1.0))));
(scbe *= (1.0 - (0.349999994 * s131f)));
}
bool s151b = s11ce;
if (s151b)
{
(s151b = (_uvCav < 1.01999998));
}
if (s151b)
{
float s1320 = max(s11c7.x, max(s11c7.y, s11c7.z));
float s1321 = (1.0 - smoothstep(0.0399999991, 0.25999999, s1320));
(s11c7 = ((s11c7 * (1.0 + ((0.899999976 * s1321) * max(0.0, (-_uvCav))))) + ((s1321 * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(scbf = lerp(scbf, max(scbf, 0.550000012), s1321));
}
if (s11cc)
{
f_elastico(s11c7);
}
(s11c7 = f_telaVera(s11c7));
}
bool s151c = (s11c5 >= 7);
if (s151c)
{
(s151c = (s11c5 <= 9));
}
if (s151c)
{
(s11c7 = lerp(s11c7, vec3_ctor(dot(s11c7, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s151e = (_uvBianca > 0.00999999978);
if (s151e)
{
bool s151f = (s11c5 >= 7);
if (s151f)
{
(s151f = (s11c5 <= 9));
}
(s151e = (!s151f));
}
bool s151d = s151e;
if (s151d)
{
bool s1520 = (_uvCopre.x > 0.5);
if (s1520)
{
bool s1521 = (s11c5 == 20);
if ((!s1521))
{
(s1521 = (s11c5 == 6));
}
(s1520 = s1521);
}
(s151d = (!s1520));
}
if (s151d)
{
float3 s1322 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1323 = dot(normalize(_uvNormal), s1322);
float s1324 = smoothstep(0.119999997, 0.879999995, s1323);
float s1325 = (1.0 - smoothstep(10.0, 34.0, s11c8));
float3 s1522 = {0, 0, 0};
bool s1523 = (_uvChi.x > 44.5);
if (s1523)
{
(s1523 = (_uvChi.x < 49.5));
}
if (s1523)
{
(s1522 = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s1522 = _uvRest);
}
float3 s1326 = s1522;
float s1327 = f_grumi(((s1326 * 30.0) + (_uvChi.y * 7.0)));
float s1328 = f_grumi(((s1326 * 85.0) + 3.0));
float s1524 = {0};
if ((s1325 > 0.00999999978))
{
(s1524 = f_grumi((s1326 * 420.0)));
}
else
{
(s1524 = 0.5);
}
float s1329 = s1524;
float s132a = ((((_uvBianca * 1.54999995) * s1324) - 0.159999996) - (0.800000012 * ((s1327 * 0.579999983) + (s1328 * 0.419999987))));
float s132b = smoothstep(-0.0120000001, 0.0850000009, s132a);
float s1525 = {0};
if ((s1325 < 0.00999999978))
{
(s1525 = 0.0);
}
else
{
(s1525 = ((max(f_fiocco(((s1326 * 95.0) + (s1328 * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s1323))), (0.800000012 * f_fiocco(((s1326 * 170.0) + s1327), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s1323))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s1325));
}
float s132c = s1525;
(s132b = max(s132b, (s132c * 0.899999976)));
if ((s11c5 == 20))
{
(s132b *= 0.75);
}
(s11c7 = lerp(s11c7, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s1329))), (s132b * 0.970000029)));
(scc1 = lerp(scc1, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s132a)) + ((0.00109999999 * s1328) * step(0.0, s132a))) + (s132c * 0.000899999985)) + (s1329 * 0.000250000012)) * s1325), s132b));
(scc0 = lerp(scc0, float3(0.5, 0.5, 1.0), s132b));
(scbc = lerp(scbc, 0.860000014, s132b));
(scbe = lerp(scbe, 1.0, s132b));
(scbf *= (1.0 - s132b));
(scbd *= (1.0 - s132b));
}
(s11c7 *= lerp(1.0, scbe, 0.349999994));
(s11c0.xyz = s11c7);
(s11c0.w = s1017);
float s132d = clamp(scbc, 0.0500000007, 1.0);
float s132e = scbd;
float s1526 = {0};
if (gl_FrontFacing)
{
(s1526 = 1.0);
}
else
{
(s1526 = -1.0);
}
float s132f = s1526;
float3 s1330 = normalize(_uvNormal);
(s1330 *= s132f);
float3 s1331 = s1330;
{
float2 s1332 = ((scc0.xy * 2.0) - 1.0);
float3x3 s1333 = f_getTangentFrame((-_uvViewPosition), s1330, _uvUvp);
(s1330 = normalize(mul(transpose(s1333), vec3_ctor((s1332 * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s11c8))), sqrt(max(0.0500000007, (1.0 - dot(s1332, s1332))))))));
if ((s11c5 == 20))
{
if ((!gl_FrontFacing))
{
(s1330 = (-s1330));
}
(s1330 = normalize((s1330 + (((s1333[0] * s1014.x) * 0.899999976) * s1014.z))));
float3 s1334 = s1333[1];
float s1335 = (s1014.y * 0.180000007);
(s1014 = normalize(((s1334 + (s1330 * s1335)) + 9.99999975e-06)));
}
if ((scc1 != 0.0))
{
float3 s1336 = ddx((-_uvViewPosition));
float3 s1337 = ddy((-_uvViewPosition));
float3 s1338 = cross(s1337, s1330);
float3 s1339 = cross(s1330, s1336);
float s133a = dot(s1336, s1338);
float3 s133b = (sign(s133a) * ((ddx(scc1) * s1338) + (ddy(scc1) * s1339)));
(s1330 = normalize(((abs(s133a) * s1330) + (clamp(s133b, (-abs(s133a)), abs(s133a)) * 1.0))));
}
}
(s11c2 += ((((s11c0.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s1330, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
if ((_uuInsieme > 0.5))
{
f_insieme_(s11c0.xyz, s132d, s132e, s1330);
if ((s1088 > 0.0))
{
(s11c0.w *= (1.0 - s1088));
}
else
{
if ((s1088 < 0.0))
{
(s11c0.w = max(s11c0.w, (((-s1088) * 0.939999998) * (1.0 - smoothstep(20.0, 50.0, _uvFogDepth)))));
}
}
float s1527 = {0};
if ((max(s11c2.x, s11c2.y) > 0.899999976))
{
(s1527 = _uuGiorno.y);
}
else
{
(s1527 = _uuGiorno.x);
}
(s11c2 *= s1527);
}
_sPhysicalMaterial_0 s133c = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s133c._udiffuseColor = s11c0.xyz);
(s133c._udiffuseContribution = (s11c0.xyz * (1.0 - s132e)));
(s133c._umetalness = s132e);
float3 s133d = max(abs(ddx(s1331)), abs(ddy(s1331)));
float s133e = max(max(s133d.x, s133d.y), s133d.z);
(s133c._uroughness = max(s132d, 0.0450000018));
(s133c._uroughness += s133e);
(s133c._uroughness = min(s133c._uroughness, 1.0));
(s133c._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s133c._uspecularColorBlended = lerp(s133c._uspecularColor, s11c0.xyz, s132e));
(s133c._uspecularF90 = 1.0);
float3 s133f = (-_uvViewPosition);
float3 s1340 = s1330;
float3 s1528 = {0, 0, 0};
if (_uisOrthographic)
{
(s1528 = float3(0.0, 0.0, 1.0));
}
else
{
(s1528 = normalize(_uvViewPosition));
}
float3 s1341 = s1528;
float3 s1342 = {0.0, 0.0, 0.0};
float s1343 = clamp(dot(s1340, s1341), 0.0, 1.0);
(s133c._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s133c._uroughness, s1343), 0.0).xy);
float s1344 = (s133c._udfg.x + s133c._udfg.y);
(s133c._umultiScatteringCompensation = (1.0 + (s133c._uspecularColorBlended * ((1.0 / s1344) - 1.0))));
_sIncidentLight_0 s1345 = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s1346 = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s1347 = {0, 0, 0, 0, 0, 0};
(s1346 = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s1346, s1345);
(s1347 = _udirectionalLightShadows[0]);
if (_ureceiveShadow)
{
float2 s1348 = abs((_uvDirectionalShadowCoord[0].xy - 0.5));
float s1349 = max(s1348.x, s1348.y);
float s134a = _udirectionalLightShadows[1]._ushadowIntensity;
float s1529 = {0};
if ((s134a > 0.0))
{
(s1529 = smoothstep(0.270000011, 0.370000005, s1349));
}
else
{
(s1529 = smoothstep(0.430000007, 0.495000005, s1349));
}
float s134b = s1529;
float s134c = {1.0};
if ((s134b < 1.0))
{
(s134c = f_getShadow_float4(_udirectionalShadowMap[0], s1347._ushadowMapSize, 1.0, s1347._ushadowBias, s1347._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
bool s152a = (s134b > 0.0);
if (s152a)
{
(s152a = (s134a <= 0.0));
}
if (s152a)
{
(s134c = lerp(s134c, 1.0, s134b));
}
else
{
if ((s134b > 0.0))
{
float2 s134d = abs((_uvDirectionalShadowCoord[1].xy - 0.5));
float s134e = (1.0 - smoothstep(0.419999987, 0.49000001, max(s134d.x, s134d.y)));
if ((s134e > 0.0))
{
(s134c = (lerp(s134c, 1.0, s134b) * lerp(1.0, f_getShadow_float4(_udirectionalShadowMap[1], _udirectionalLightShadows[1]._ushadowMapSize, 1.0, _udirectionalLightShadows[1]._ushadowBias, 1.0, _uvDirectionalShadowCoord[1]), (s134b * s134e))));
}
}
}
(s1345._ucolor *= s134c);
}
if ((_uuInsieme > 0.5))
{
(s1345._ucolor *= s104c);
}
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s1345, s133f, s1340, s1341, s1342, s133c, s11c1);
(s1346 = _udirectionalLights[1]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s1346, s1345);
(s1347 = _udirectionalLightShadows[1]);
if ((_uuInsieme > 0.5))
{
(s1345._ucolor *= s104c);
}
float3 s134f = f_getAmbientLightIrradiance(_uambientLightColor);
if ((_uuInsieme > 0.5))
{
float3 s1350 = normalize(mul(s1340, transpose(mat3_ctor(_uviewMatrix))));
(s134f = (f_luceCielo(s1350, s104c) * s104b));
bool s152b = (_uuGiorno.w > 0.00999999978);
if ((!s152b))
{
(s152b = (_uuLumi[0].w > 0.0));
}
if (s152b)
{
float3 s1351 = (_ucameraPosition + _uvFoschiaDir);
(s134f += ((f_luceCase(s1351, s1350) * _uuGiorno.w) + f_luceLumi(s1351, s1350)));
}
}
(s134f += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s1340));
float3 s1352 = s1340;
float3 s1353 = f_getIndirectLightRadiance(reflect((-s1341), s1352), s1352, s133c._uroughness);
float3 s1354 = {0.0, 0.0, 0.0};
if ((_uuInsieme < 0.5))
{
(s134f += f_getIBLIrradiance(s1340));
}
float3 s1355 = {0, 0, 0};
bool s152c = (_uuInsieme > 0.5);
if (s152c)
{
(s152c = (s133c._uroughness > 0.620000005));
}
if (s152c)
{
(s1355 = ((f_luceCielo(normalize(mul(lerp(reflect((-s1341), s1340), s1340, (s133c._uroughness * s133c._uroughness)), transpose(mat3_ctor(_uviewMatrix)))), s104c) * 0.318309873) * _uenvMapIntensity));
}
else
{
(s1355 = f_getIBLRadiance(s1341, s1340, s133c._uroughness));
}
if ((_uuInsieme > 0.5))
{
(s1355 *= (s104b * (0.449999988 + (0.550000012 * s104c))));
}
(s1353 += s1355);
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s134f, s133f, s1340, s1341, s1342, s133c, s11c1);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s1353, s1354, s133f, s1340, s1341, s1342, s133c, s11c1);
f_luceStoffa__sReflectedLight_0(s11c1, s1330, _uvViewPosition, scbb, s132d, scbf);
(s11c1._uindirectDiffuse *= scbe);
(s11c1._uindirectSpecular *= (scbe * scbe));
bool s152f = (s11c5 == 8);
if (s152f)
{
(s152f = (_uvUvp.x > 0.200000003));
}
bool s152e = s152f;
if (s152e)
{
(s152e = (_uvUvp.y > 0.870000005));
}
bool s152d = s152e;
if (s152d)
{
(s152d = (s11c8 < 5.0));
}
if (s152d)
{
float3 s1356 = normalize(_uvViewPosition);
float s1357 = dot(s1330, normalize((s1356 + float3(-0.360000014, 0.340000004, 0.819999993))));
float s1358 = dot(s1330, normalize((s1356 + float3(0.180000007, -0.349999994, 0.910000026))));
float s1359 = ((1.0 - smoothstep(1.79999995, 5.0, s11c8)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s135a = clamp((dot((s11c1._uindirectDiffuse + s11c1._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s11c0.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s11c1._uindirectSpecular += ((s1359 * s135a) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s1357)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s1358)))));
}
bool s1530 = (s11c5 == 20);
if (s1530)
{
(s1530 = (s1016 > 0.0));
}
if (s1530)
{
float3 s135b = normalize(_uvViewPosition);
float3 s135c = normalize((_udirectionalLights[0]._udirection + s135b));
float s135d = clamp((dot(s11c1._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s11c0.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s135e = dot(s1014, s135c);
float s135f = dot(normalize((s1014 - (s1330 * 0.159999996))), s135c);
(s11c1._udirectSpecular *= 0.349999994);
(s11c1._udirectSpecular += (((_udirectionalLights[0]._ucolor * s1016) * s135d) * ((0.0399999991 * pow(max(0.0, (1.0 - (s135e * s135e))), 46.0)) + (((s11c0.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s135f * s135f))), 12.0)))));
float3 s1360 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1361 = dot(s1014, normalize((s1360 + s135b)));
float s154a = max(0.0, (1.0 - (s1361 * s1361)));
(s11c1._uindirectSpecular += (((((s1016 * scbe) * s11c1._uindirectDiffuse) / (s11c0.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s154a * s154a) * s154a) * s154a) * s154a) * s154a) * s154a) * s154a) * s154a)));
}
{
float3 s1362 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1363 = max(0.0, dot(_udirectionalLights[0]._udirection, s1362));
float s1364 = (0.5 - (0.5 * dot(s1330, s1362)));
bool s1531 = (s11c5 >= 7);
if (s1531)
{
(s1531 = (s11c5 <= 9));
}
bool s1365 = s1531;
float s1532 = {0};
if (s1365)
{
(s1532 = 0.949999988);
}
else
{
(s1532 = 0.25999999);
}
(s11c1._uindirectDiffuse += (((((((s11c0.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s1363) * s1364) * s1532) * lerp(1.0, scbe, 0.600000024)));
if ((scc2 > 0.00999999978))
{
(s11c1._udirectDiffuse *= (1.0 - (0.400000006 * scc2)));
(s11c1._uindirectDiffuse = (lerp(s11c1._uindirectDiffuse, (vec3_ctor(dot(s11c1._uindirectDiffuse, float3(0.333000004, 0.333000004, 0.333000004))) * float3(1.08000004, 1.0, 0.879999995)), (0.699999988 * scc2)) + (((((s11c0.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.170000002, 0.144999996, 0.115000002)) * scc2) * max(0.0, s1363))));
}
if (s1365)
{
float s1366 = dot(s1330, _udirectionalLights[0]._udirection);
float s1533 = {0};
if ((s11c5 == 7))
{
(s1533 = 1.0);
}
else
{
float s1534 = {0};
if ((s11c5 == 8))
{
(s1534 = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s1534 = 0.0);
}
(s1533 = s1534);
}
(s11c1._udirectDiffuse += ((((((s11c0.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s1533)) * smoothstep(-0.319999993, 0.0199999996, s1366)) * smoothstep(0.550000012, 0.0799999982, s1366)) * scbe));
}
}
{
float s154b = (1.0 - clamp(dot(s1330, normalize(_uvViewPosition)), 0.0, 1.0));
float s1367 = ((s154b * s154b) * s154b);
(s11c1._uindirectDiffuse *= (1.0 + ((((1.0 - scbb) * scbf) * s1367) * 1.60000002)));
bool s1535 = (s11c5 >= 7);
if (s1535)
{
(s1535 = (s11c5 <= 9));
}
if (s1535)
{
float s1536 = {0};
if ((s11c5 == 7))
{
(s1536 = 0.800000012);
}
else
{
(s1536 = 2.0);
}
(s11c1._udirectDiffuse += (((s11c0.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s1367) * s1536));
}
}
float3 s1368 = (s11c1._udirectDiffuse + s11c1._uindirectDiffuse);
float3 s1369 = (s11c1._udirectSpecular + s11c1._uindirectSpecular);
float3 s136a = ((s1368 + s1369) + s11c2);
(out_pc_fragColor = vec4_ctor(s136a, s11c0.w));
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
float s136b = (1.0 - exp(((((-_ufogDensity) * _ufogDensity) * _uvFogDepth) * _uvFogDepth)));
if ((_uuInsieme < 0.5))
{
(out_pc_fragColor.xyz = lerp(out_pc_fragColor.xyz, _ufogColor, s136b));
}
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
